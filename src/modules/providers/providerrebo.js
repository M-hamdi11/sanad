import mongoose from "mongoose";
import { base_rebo } from "../../common/rebosatories/base_rebo.js";
import providermodel from "../../models/providerchema.js";

const CATEGORY_POPULATE = { path: "category", select: "name icon isEmergency" };

function getCategoryPopulate() {
  return mongoose.modelNames().includes("Category")
    ? CATEGORY_POPULATE
    : undefined;
}

const PUBLIC_EXCLUDE_SELECT =
  "-password -phone -phoneHash -nationalId -nationalIdImage";

const PUBLIC_EXCLUDE_PROJECT = {
  password: 0,
  phone: 0,
  phoneHash: 0,
  nationalId: 0,
  nationalIdImage: 0,
};

export class provider_rebo extends base_rebo {
  constructor() {
    super(providermodel);
  }

  async findByEmailOrPhone({ email, phone, phoneHash }) {
    return this.findOne({
      $or: [{ email }, { phoneHash }, { phone }],
    });
  }

  async findByEmailWithPassword(email) {
    return this.findOne({ email }, "+password");
  }

  async findPhoneConflict(providerId, { phone, phoneHash }) {
    return this.findOne({
      _id: { $ne: providerId },
      $or: [{ phoneHash }, { phone }],
    });
  }

  async updateProfile(providerId, updates) {
    return this.update(
      providerId,
      updates,
      { new: true, runValidators: true },
      "+nationalId +nationalIdImage"
    );
  }

  async findApprovedPublic(matchFilter, { sortStage, skip, limit }) {
    const [providers, total] = await Promise.all([
      this.findAll(matchFilter, {
        select: PUBLIC_EXCLUDE_SELECT,
        populate: getCategoryPopulate(),
        sort: sortStage,
        skip,
        limit,
      }),
      this.count(matchFilter),
    ]);

    return { providers, total };
  }

  async findApprovedNear({
    matchFilter,
    lng,
    lat,
    maxDistance,
    sortStage,
    skip,
    limit,
  }) {
    const pipeline = [
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distance",
          spherical: true,
          query: matchFilter,
          ...(maxDistance !== undefined && { maxDistance }),
        },
      },
    ];

    if (sortStage) {
      pipeline.push({ $sort: sortStage });
    }

    pipeline.push(
      { $project: PUBLIC_EXCLUDE_PROJECT },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: "count" }],
        },
      }
    );

    const [result] = await this.model.aggregate(pipeline);
    return {
      providers: result?.data || [],
      total: result?.totalCount?.[0]?.count || 0,
    };
  }

  async findAllForAdmin(filter = {}) {
    return this.findAll(filter, {
      select: "-password -phoneHash -nationalId -nationalIdImage",
      populate: getCategoryPopulate(),
      sort: { createdAt: -1 },
    });
  }

  async findApprovedPublicById(providerId) {
    return this.findOne(
      { _id: providerId, status: "approved" },
      PUBLIC_EXCLUDE_SELECT,
      getCategoryPopulate()
    );
  }
}

export const providerRebo = new provider_rebo();
