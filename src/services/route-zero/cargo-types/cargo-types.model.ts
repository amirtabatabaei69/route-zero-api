import mongoose, { Schema, Document } from "mongoose";

export interface ICargoType extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  defaultWeightKg: number;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CargoTypeSchema = new Schema<ICargoType>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    defaultWeightKg: { type: Number, required: true },
    description: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  },
);

CargoTypeSchema.virtual("id").get(function(this: ICargoType) {
  return this._id.toString();
});

export const CargoType = mongoose.model<ICargoType>(
  "CargoType",
  CargoTypeSchema,
);
