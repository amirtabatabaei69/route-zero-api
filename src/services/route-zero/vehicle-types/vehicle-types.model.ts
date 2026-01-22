import mongoose, { Schema, Document } from "mongoose";

export interface IVehicleType extends Document {
  _id: mongoose.Types.ObjectId;

  name: string;
  description: string;

  createdAt: Date;
  updatedAt: Date;
}

const vehicleTypeSchema = new Schema<IVehicleType>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true },
  },
);

vehicleTypeSchema.virtual("id").get(function(this: IVehicleType) {
  return this._id.toString();
});

export const VehicleType = mongoose.model<IVehicleType>(
  "VehicleType",
  vehicleTypeSchema,
);