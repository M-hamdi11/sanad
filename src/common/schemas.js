import { z } from "zod";

const emailField = z.string().trim().toLowerCase().pipe(z.email());
const passwordField = z
  .string()
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/,
    "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
  );
const egyptPhoneField = z
  .string()
  .trim()
  .regex(/^(?:\+20|0020|0)1[0125][0-9]{8}$/, "Invalid Egyptian phone number");
const objectIdField = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid id format");
const coordinatesField = z.tuple([
  z.number().min(-180).max(180),
  z.number().min(-90).max(90),
]);

const providerProfileFields = {
  name: z.string().trim().min(3).max(255),
  phone: egyptPhoneField,
  profileImage: z.string(),
  category: objectIdField,
  bio: z.string().max(500),
  experienceYears: z.number().min(0),
  pricePerHour: z.number().min(0),
  workImages: z.array(z.string()),
  nationalId: z.string(),
  nationalIdImage: z.string(),
};

export const providerSignUpSchema = z.object({
  body: z.object({
    name: providerProfileFields.name,
    email: emailField,
    password: passwordField,
    phone: egyptPhoneField,

    // service info
    profileImage: providerProfileFields.profileImage.optional(),
    category: providerProfileFields.category.optional(),
    bio: providerProfileFields.bio.optional(),
    experienceYears: providerProfileFields.experienceYears.optional(),
    pricePerHour: providerProfileFields.pricePerHour.optional(),
    workImages: providerProfileFields.workImages.optional(),

    // verification
    nationalId: providerProfileFields.nationalId.optional(),
    nationalIdImage: providerProfileFields.nationalIdImage.optional(),

    // location
    location: z
      .object({
        type: z.literal("Point").optional(),
        coordinates: coordinatesField,
      })
      .optional(),
  }),
});

export const providerSignInSchema = z.object({
  body: z.object({
    email: emailField,
    password: z.string().min(1, "Password is required"),
  }),
});

export const updateProviderProfileSchema = z.object({
  body: z
    .object({
      name: providerProfileFields.name.optional(),
      phone: providerProfileFields.phone.optional(),
      profileImage: providerProfileFields.profileImage.optional(),
      category: providerProfileFields.category.optional(),
      bio: providerProfileFields.bio.optional(),
      experienceYears: providerProfileFields.experienceYears.optional(),
      pricePerHour: providerProfileFields.pricePerHour.optional(),
      workImages: providerProfileFields.workImages.optional(),
      nationalId: providerProfileFields.nationalId.optional(),
      nationalIdImage: providerProfileFields.nationalIdImage.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required to update",
    }),
});

export const changeProviderPasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordField,
  }),
});

export const updateProviderAvailabilitySchema = z.object({
  body: z.object({
    isAvailable: z.boolean(),
  }),
});

export const updateProviderLocationSchema = z.object({
  body: z.object({
    coordinates: coordinatesField,
  }),
});

export const getProvidersQuerySchema = z.object({
  query: z
    .object({
      category: objectIdField.optional(),
      isAvailable: z.enum(["true", "false"]).optional(),
      minPrice: z.coerce.number().min(0).optional(),
      maxPrice: z.coerce.number().min(0).optional(),
      lat: z.coerce.number().min(-90).max(90).optional(),
      lng: z.coerce.number().min(-180).max(180).optional(),
      maxDistance: z.coerce.number().positive().optional(),
      sortBy: z
        .enum(["distance", "rating", "price_asc", "price_desc", "newest"])
        .optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10),
    })
    .refine((q) => (q.lat === undefined) === (q.lng === undefined), {
      message: "lat and lng must be provided together",
    }),
});

export const providerIdParamSchema = z.object({
  params: z.object({
    id: objectIdField,
  }),
});

const categoryFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500),
  icon: z.string(),
  isEmergency: z.boolean(),
  isActive: z.boolean(),
};

export const createCategorySchema = z.object({
  body: z.object({
    name: categoryFields.name,
    description: categoryFields.description.optional(),
    icon: categoryFields.icon.optional(),
    isEmergency: categoryFields.isEmergency.optional(),
    isActive: categoryFields.isActive.optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: objectIdField,
  }),
  body: z
    .object({
      name: categoryFields.name.optional(),
      description: categoryFields.description.optional(),
      icon: categoryFields.icon.optional(),
      isEmergency: categoryFields.isEmergency.optional(),
      isActive: categoryFields.isActive.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required to update",
    }),
});

export const categoryIdParamSchema = z.object({
  params: z.object({
    id: objectIdField,
  }),
});

export const getCategoriesQuerySchema = z.object({
  query: z.object({
    isEmergency: z.enum(["true", "false"]).optional(),
    isActive: z.enum(["true", "false"]).optional(),
    search: z.string().trim().optional(),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: emailField,
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: emailField,
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
    newPassword: passwordField,
  }),
});

export const adminSignInSchema = z.object({
  body: z.object({
    email: emailField,
    password: z.string().min(1, "Password is required"),
  }),
});

export const getAdminProvidersQuerySchema = z.object({
  query: z.object({
    status: z
      .enum(["pending", "approved", "rejected", "suspended"])
      .optional(),
  }),
});

export const updateProviderStatusSchema = z.object({
  params: z.object({
    id: objectIdField,
  }),
  body: z.object({
    status: z.enum(["pending", "approved", "rejected", "suspended"]),
  }),
});
export const changeClientPasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, "current password is required"),
      newPassword: z
        .string()
        .min(8, "new password must be at least 8 characters"),
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: "new password must be different from current password",
      path: ["newPassword"],
    }),
});
export const getAdminClientsQuerySchema = z.object({
  query: z.object({
    status: z.enum(["active", "suspended"]).optional(),
  }),
});
export const updateClientLocationSchema = z.object({
  body: z.object({
    coordinates: z
      .tuple([
        z.number().min(-180).max(180), // longitude
        z.number().min(-90).max(90), // latitude
      ])
      .describe("[longitude, latitude]"),
  }),
});
export const updateClientProfileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2, "name is too short").max(50).optional(),
      profileImage: z.string().url("invalid image url").optional(),
      phone: z
        .string()
        .regex(/^\+?[0-9]{10,15}$/, "invalid phone number")
        .optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "at least one field is required",
    }),
});
export const updateClientStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, "invalid client id"),
  }),
  body: z
    .object({
      status: z.enum(["active", "suspended"]),
    })
    .strict(),
});

export const clientSignUpSchema = z.object({
  body: z.strictObject({
    name: z.string().trim().min(2, "name is too short").max(50),
    email: emailField,
    password: passwordField,
    phone: clientPhoneField,
    profileImage: z.url("invalid image url").optional(),
    address: z.string().trim().max(255).optional(),
    location: z
      .object({
        type: z.literal("Point").optional(),
        coordinates: coordinatesField, // [lng, lat]
      })
      .optional(),
  }),
});

export const clientSignInSchema = z.object({
  body: z.strictObject({
    email: emailField,
    password: z.string().min(1, "Password is required"),
  }),
});