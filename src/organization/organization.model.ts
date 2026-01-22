import mongoose, { Schema, Document } from 'mongoose';

enum Features {
  module1 = 'module1',
  module2 = 'module2',
  advancedAnalytics = 'advanced-analytics',
}

enum Plan {
  starter = 'starter',
  professional = 'professional',
  enterprise = 'enterprise',
}

export interface IOrganization extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  domain: string;

  address?: string;
  phone?: string;
  postcode?: string;

  isPlatform: boolean;

  modules: mongoose.Types.ObjectId[];

  features: Features[];
  plan: Plan;

  limits: {
    maxUsers: number;
    maxProjects?: number;
    maxStorage?: number;
  };

  ownerId?: mongoose.Types.ObjectId;

  stripeCustomerId?: string;
  subscriptionStatus: 'active' | 'canceled' | 'past_due' | 'trialing';
  subscriptionEndsAt?: Date;
  trialEndsAt?: Date;

  settings: {
    allowUserInvites: boolean;
    requireEmailVerification: boolean;
    allowedDomains: string[];
  };

  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true,
    },

    domain: { type: String, lowercase: true },

    address: { type: String, trim: true },
    phone: { type: String, trim: true },
    postcode: { type: String, trim: true },

    isPlatform: {
      type: Boolean,
      default: false,
      index: true,
    },

    modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],

    plan: {
      type: String,
      enum: Object.values(Plan),
      default: Plan.starter,
      required: true,
    },

    features: [
      {
        type: String,
        enum: Object.values(Features),
      },
    ],

    limits: {
      maxUsers: { type: Number, default: 5 },
      maxProjects: { type: Number },
      maxStorage: { type: Number },
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },

    stripeCustomerId: String,
    subscriptionStatus: {
      type: String,
      enum: ['active', 'canceled', 'past_due', 'trialing'],
      default: 'trialing',
    },
    subscriptionEndsAt: Date,
    trialEndsAt: Date,

    settings: {
      allowUserInvites: { type: Boolean, default: true },
      requireEmailVerification: { type: Boolean, default: true },
      allowedDomains: [String],
    },

    deletedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  }
);

organizationSchema.virtual('id').get(function (this: IOrganization) {
  return this._id.toString();
});

organizationSchema.virtual('users', {
  ref: 'User',
  localField: '_id',
  foreignField: 'organizationId',
});

organizationSchema.index({ deletedAt: 1 });

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);