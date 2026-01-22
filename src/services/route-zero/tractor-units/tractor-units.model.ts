import mongoose, { Schema, Document } from "mongoose";

export interface ITractorUnit extends Document {
  _id: mongoose.Types.ObjectId;
  vehicleType: mongoose.Types.ObjectId;
  manufacturer: string;
  model: string;
  year: number;
  batteryCapacity: number;
  usableBattery: number;
  createdAt: Date;
  updatedAt: Date;
}

const TractorUnitSchema = new Schema<ITractorUnit>(
  {
    vehicleType: {
      type: Schema.Types.ObjectId,
      ref: "VehicleType",
      required: true,
      index: true,
    },
    manufacturer: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    batteryCapacity: { type: Number, required: true },
    usableBattery: { type: Number, required: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  },
);

TractorUnitSchema.virtual("id").get(function(this: ITractorUnit) {
  return this._id.toString();
});

TractorUnitSchema.index(
  { manufacturer: 1, model: 1, year: 1 },
  { unique: true },
);

export const TractorUnit = mongoose.model<ITractorUnit>(
  "TractorUnit",
  TractorUnitSchema,
);
