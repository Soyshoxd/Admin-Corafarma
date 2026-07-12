import axios from "axios";

const CLOUD_NAME = "dy0r9qeje";
const BASE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/`;

const IMAGE_PRESETS = {
  logo: "f_auto,q_auto,h_200,c_limit/",
  category: "f_auto,q_auto,w_600,h_600,c_fill,g_auto/",
  product: "f_auto,q_auto,w_800,h_800,c_fill,g_auto/",
  campa: "f_auto,q_auto,w_900,h_900,c_fill,g_auto/",
  banner: "w_1920/",
  campaigns: "w_1920,h_600,c_fill/",
  email: "f_auto,q_auto,w_1200,h_600,c_fill,g_auto/"
};

const uploadImageToCloudinary = async (file, type = "product", publicId = null) => {

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "imagenes-corafarma");

  // 👇 SOLO esto se agrega para sobrescribir
  if (publicId) {
    formData.append("public_id", publicId);
    formData.append("overwrite", "true");
    formData.append("invalidate", "true"); // 👈 MUY IMPORTANTE
  }

  const response = await axios.post(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    formData
  );

  const { public_id } = response.data;

  const optimizedUrl = `${BASE_URL}${IMAGE_PRESETS[type]}${public_id}`;

  return {
    url: optimizedUrl,
    publicId: public_id
  };
};

export default uploadImageToCloudinary;
