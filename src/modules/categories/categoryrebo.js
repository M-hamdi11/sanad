import { base_rebo } from "../../common/rebosatories/base_rebo.js";
import categorymodel from "../../models/categoryschema.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export class category_rebo extends base_rebo {
  constructor() {
    super(categorymodel);
  }

  async findByName(name) {
    return this.findOne({
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    });
  }

  async findNameConflict(categoryId, name) {
    return this.findOne({
      _id: { $ne: categoryId },
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    });
  }

  async findAllFiltered(filter = {}) {
    return this.findAll(filter, { sort: { createdAt: -1 } });
  }
}

export const categoryRebo = new category_rebo();
