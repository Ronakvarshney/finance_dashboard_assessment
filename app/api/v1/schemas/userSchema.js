const { z } = require("zod");

const createUserSchema = z.object({
  name: z.string().min(2, "minimum 2 characters are required").trim(),
  email: z.string().email("Please provide valid email").toLowerCase().trim(),
  password: z.string().min(6, "minimum 6 characters required"),
  userRole: z.enum(["viewer", "analyst"]),
  status: z.enum(["active", "inactive"]),
});



module.exports = createUserSchema;