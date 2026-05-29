// import mongoose from "mongoose";

// const mongodbUrl=process.env.MONGODB_URL

// if(!mongodbUrl){
//  throw new Error("db error")
// }



// let cached=global.mongoose
// if(!cached){
//     cached=global.mongoose={conn:null,promise:null}
// }

// const connectDb=async ()=>{
//     if(cached.conn){
       
//         return cached.conn
//     }

//     if(!cached.promise){
      
//         cached.promise=mongoose.connect(mongodbUrl).then((conn)=>conn.connection)
//     }
//     try {
//         const conn=await cached.promise
//         return conn
//     } catch (error) {
//         console.log(error)
//     }

// }

// export default connectDb



import mongoose from "mongoose"

const MONGODB_URL = process.env.MONGODB_URL!

if (!MONGODB_URL) {
  throw new Error("Please define MONGODB_URL in .env.local")
}

let cached = (global as any).mongoose

if (!cached) {
  cached = (global as any).mongoose = {
    conn: null,
    promise: null
  }
}

async function connectDb() {

  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URL, {
      bufferCommands: false
    }).then((mongoose) => mongoose)
  }

  cached.conn = await cached.promise
  return cached.conn
}

export default connectDb