import mongoose, { Schema, Document } from "mongoose";

export interface IModule extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  path: string;
  icon?: string;
}

const ModuleSchema = new Schema<IModule>(
  {
    name: { type: String, required: true },
    path: { type: String, required: true, unique: true },
    icon: { type: String, required: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  },
);

ModuleSchema.virtual("id").get(function(this: IModule) {
  return this._id.toString();
});

export const Module = mongoose.model<IModule>("Module", ModuleSchema);