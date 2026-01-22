import mongoose, { Schema, Document } from "mongoose";

export interface IEnergyModel extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  baseKwhPerKm: number;
  weightFactor: number;
  tempFactor: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnergyModelSchema = new Schema<IEnergyModel>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    baseKwhPerKm: { type: Number, required: true },
    weightFactor: { type: Number, required: true },
    tempFactor: { type: Number, required: true },
    description: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  },
);

EnergyModelSchema.virtual("id").get(function(this: IEnergyModel) {
  return this._id.toString();
});

export const EnergyModel = mongoose.model<IEnergyModel>(
  "EnergyModel",
  EnergyModelSchema,
);
