import express from 'express';
import mailchimp from 'mailchimp-api-v3';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { createError } from '../middleware/errorHandler';

const router = express.Router();
const prisma = new PrismaClient();

// Initialize MailChimp client
const mailchimpClient = new mailchimp(process.env.MAILCHIMP_API_KEY!);

// Subscribe user to newsletter
router.post('/subscribe', async (req: any, res, next) => {
  try {
    const { email, preferences = {} } = req.body;
    const userId = req.user.id;

    if (!email) {
      throw createError('Email is required', 400);
    }

    // Check if already subscribed
    const existingSubscription = await prisma.subscription.findUnique({
      where: {
        userId_email: {
          userId,
          email
        }
      }
    });

    if (existingSubscription) {
      if (existingSubscription.status === 'active') {
        throw createError('Email already subscribed', 409);
      } else {
        // Reactivate subscription
        await prisma.subscription.update({
          where: { id: existingSubscription.id },
          data: { status: 'active' }
        });

        // Add to MailChimp
        await mailchimpClient.post(`/lists/${process.env.MAILCHIMP_LIST_ID}/members`, {
          email_address: email,
          status: 'subscribed',
          merge_fields: {
            FNAME: req.user.name?.split(' ')[0] || '',
            LNAME: req.user.name?.split(' ').slice(1).join(' ') || '',
            USER_ID: userId
          },
          tags: ['product-aggregator', 'pm-portfolio']
        });

        return res.json({
          message: 'Subscription reactivated successfully',
          email,
          status: 'active'
        });
      }
    }

    // Create new subscription
    const subscription = await prisma.subscription.create({
      data: {
        userId,
        email,
        status: 'active'
      }
    });

    // Add to MailChimp
    try {
      await mailchimpClient.post(`/lists/${process.env.MAILCHIMP_LIST_ID}/members`, {
        email_address: email,
        status: 'subscribed',
        merge_fields: {
          FNAME: req.user.name?.split(' ')[0] || '',
          LNAME: req.user.name?.split(' ').slice(1).join(' ') || '',
          USER_ID: userId
        },
        tags: ['product-aggregator', 'pm-portfolio']
      });
    } catch (mailchimpError: any) {
      logger.error('MailChimp subscription error:', mailchimpError);
      
      if (mailchimpError.status === 400 && mailchimpError.title === 'Member Exists') {
        // Member already exists in MailChimp, just update our database
        logger.info('Member already exists in MailChimp');
      } else {
        throw createError('Failed to add to mailing list', 500);
      }
    }

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'newsletter_subscribe',
        userId,
        data: {
          email,
          preferences
        }
      }
    });

    res.status(201).json({
      message: 'Successfully subscribed to newsletter',
      subscription: {
        id: subscription.id,
        email: subscription.email,
        status: subscription.status
      }
    });
  } catch (error) {
    next(error);
  }
});

// Unsubscribe user from newsletter
router.post('/unsubscribe', async (req: any, res, next) => {
  try {
    const { email } = req.body;
    const userId = req.user.id;

    if (!email) {
      throw createError('Email is required', 400);
    }

    // Find subscription
    const subscription = await prisma.subscription.findUnique({
      where: {
        userId_email: {
          userId,
          email
        }
      }
    });

    if (!subscription) {
      throw createError('Subscription not found', 404);
    }

    // Update subscription status
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'unsubscribed' }
    });

    // Update in MailChimp
    try {
      const memberId = Buffer.from(email.toLowerCase()).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      
      await mailchimpClient.patch(`/lists/${process.env.MAILCHIMP_LIST_ID}/members/${memberId}`, {
        status: 'unsubscribed'
      });
    } catch (mailchimpError: any) {
      logger.error('MailChimp unsubscribe error:', mailchimpError);
      // Continue even if MailChimp update fails
    }

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'newsletter_unsubscribe',
        userId,
        data: { email }
      }
    });

    res.json({
      message: 'Successfully unsubscribed from newsletter',
      email,
      status: 'unsubscribed'
    });
  } catch (error) {
    next(error);
  }
});

// Get user subscriptions
router.get('/', async (req: any, res, next) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        email: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });

    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
});

// Update subscription preferences
router.put('/:subscriptionId', async (req: any, res, next) => {
  try {
    const { subscriptionId } = req.params;
    const { preferences } = req.body;

    const subscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: req.user.id
      }
    });

    if (!subscription) {
      throw createError('Subscription not found', 404);
    }

    // Update preferences in MailChimp
    try {
      const memberId = Buffer.from(subscription.email.toLowerCase()).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      
      await mailchimpClient.patch(`/lists/${process.env.MAILCHIMP_LIST_ID}/members/${memberId}`, {
        merge_fields: {
          PREFERENCES: JSON.stringify(preferences)
        }
      });
    } catch (mailchimpError: any) {
      logger.error('MailChimp preferences update error:', mailchimpError);
    }

    // Track analytics event
    await prisma.analytics.create({
      data: {
        event: 'subscription_preferences_update',
        userId: req.user.id,
        data: {
          subscriptionId,
          preferences
        }
      }
    });

    res.json({
      message: 'Subscription preferences updated successfully',
      preferences
    });
  } catch (error) {
    next(error);
  }
});

// Webhook endpoint for MailChimp events
router.post('/webhook', async (req, res) => {
  try {
    const { type, data } = req.body;

    if (type === 'unsubscribe') {
      const email = data.email;
      
      // Find and update subscription in database
      const subscription = await prisma.subscription.findFirst({
        where: { email }
      });

      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'unsubscribed' }
        });

        logger.info(`Updated subscription status for ${email} via webhook`);
      }
    }

    res.status(200).json({ message: 'Webhook processed successfully' });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

export default router;
