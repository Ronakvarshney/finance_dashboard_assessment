const { z } = require("zod");


const loginSchemaValidate = z.object({
  email: z.string().email("Please provide valid email").toLowerCase().trim(),
  password: z.string().min(6, "minimum 6 characters required"),
  role: z.enum(["viewer", "analyst", "admin"]),
});

module.exports = {
  loginSchemaValidate,
};
