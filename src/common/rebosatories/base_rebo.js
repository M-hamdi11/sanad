export class base_rebo {
  constructor(Model) {
    this.model = Model;
  }

  async findAll(filter = {}, { select, sort, skip, limit, populate } = {}) {
    const query = this.model.find(filter);
    if (select) query.select(select);
    if (populate) query.populate(populate);
    if (sort) query.sort(sort);
    if (skip !== undefined) query.skip(skip);
    if (limit !== undefined) query.limit(limit);
    return query;
  }

  async findById(id, select = "", populate = "") {
    const query = this.model.findById(id);
    if (select) query.select(select);
    if (populate) query.populate(populate);
    return query;
  }

  async findOne(filter, select = "", populate = "") {
    const query = this.model.findOne(filter);
    if (select) query.select(select);
    if (populate) query.populate(populate);
    return query;
  }

  async create(data) {
    return this.model.create(data);
  }

  async update(id, data, options = { new: true }, select = "") {
    const query = this.model.findByIdAndUpdate(id, data, options);
    if (select) query.select(select);
    return query;
  }

  async delete(id) {
    return this.model.findByIdAndDelete(id);
  }

  async count(filter = {}) {
    return this.model.countDocuments(filter);
  }
}