import mongoose from "mongoose";

const MONGO_URI = "mongodb://localhost:27017/flowerCRM";

interface Lead {
  orderDate: any;
  shippingDate: any;
  [key: string]: any;
}

interface AllData {
  _id: mongoose.Types.ObjectId;
  lead?: Lead;
}

const allDataSchema = new mongoose.Schema({}, { strict: false });
const AllDataModel = mongoose.model<AllData>("allData", allDataSchema, "allData");

async function forceConvertDates() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const cursor = AllDataModel.find({ "lead": { $exists: true } }).cursor();
    let count = 0;

    for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
      const lead = doc.lead!;
      const newLead = { ...lead };

      // Принудительно конвертируем в Date
      newLead.orderDate = lead.orderDate ? new Date(lead.orderDate) : null;
      newLead.shippingDate = lead.shippingDate ? new Date(lead.shippingDate) : null;

      await AllDataModel.updateOne(
        { _id: doc._id },
        { $set: { lead: newLead } }
      );
      count++;
    }

    console.log(`Finished! Updated ${count} documents.`);
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error:", error);
  }
}

forceConvertDates();
