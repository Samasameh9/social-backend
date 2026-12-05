import  express  from 'express';
import mongoose from "mongoose";
import { DB_URI } from "../config.js";
import { realTimeGateway } from '../modules/index.js';


export const bootstrapDB = async (app:express.Application, port:number) => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 3000 });
    // await UserModel.syncIndexes();
    console.log(`DB is connected successfully`);
   const httpServer= app.listen(port, () => {
      console.log(`server is running at port ${port}`);
    });
realTimeGateway.initializeIo(httpServer)

  } catch (error) {
    console.log(error);
    console.log(`DB failed to connect`);
  }
};
