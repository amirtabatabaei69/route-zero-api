import mongoose, { Schema, Document } from 'mongoose';
import { UserRole } from '../user/user.model';

export interface IInvitation extends Document {
  _id: mongoose.Types.ObjectId;

  email: string;
  organizationId: mongoose.Types.ObjectId;
  role: UserRole;

  invitedBy: mongoose.Types.ObjectId;
  token: string;

  status: 'pending' | 'accepted' | 'expired';
  expiresAt: Date;
  acceptedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const invitationSchema = new Schema<IInvitation>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      index: true,
    },

    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    role: {
      type: String,
      enum: Object.values(UserRole),
      required: true,
    },

    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    status: {
      type: String,
      enum: ['pending', 'accepted', 'expired'],
      default: 'pending',
    },

    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },

    acceptedAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  }
);

invitationSchema.virtual('id').get(function (this: IInvitation) {
  return this._id.toString();
});

invitationSchema.index({ organizationId: 1, email: 1 });

export const Invitation = mongoose.model<IInvitation>('Invitation', invitationSchema);