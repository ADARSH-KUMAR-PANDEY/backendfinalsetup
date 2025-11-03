// import multer from "multer";

// // C:\Users\adars\OneDrive\Desktop\Backend1\public\temp

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "./../public/temp")
//   },
//   filename: function (req, file, cb) {
//     cb(null, file.originalname)
//   }
// })

// const upload = multer({
//     storage: storage
// })

// export {upload}


import multer from "multer";
import path from "path";
import fs from "fs";

const tempDir = path.resolve("public/temp");

if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true }); // if public/temp is not available it will create mkdir new directory 

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, tempDir); // ✅ absolute path
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

export { upload };