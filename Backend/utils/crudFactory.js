export const createCrudController = (Model, options = {}) => {
  const { searchFields = [], defaultSort = { createdAt: -1 }, populate = [] } = options;

  const buildFilter = (req) => {
    const filter = { pharmacyId: req.pharmacyId };
    const q = req.query.search?.trim();
    if (q && searchFields.length) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = searchFields.map((field) => ({ [field]: regex }));
    }
    return filter;
  };

  const getAll = async (req, res) => {
    const query = Model.find(buildFilter(req)).sort(defaultSort);
    if (populate.length) query.populate(populate);
    const docs = await query;
    return res.status(200).json({ success: true, count: docs.length, data: docs });
  };

  const getOne = async (req, res) => {
    const query = Model.findOne({ _id: req.params.id, pharmacyId: req.pharmacyId });
    if (populate.length) query.populate(populate);
    const doc = await query;
    if (!doc) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }
    return res.status(200).json({ success: true, data: doc });
  };

  const create = async (req, res) => {
    const doc = await Model.create({ ...req.body, pharmacyId: req.pharmacyId });
    return res.status(201).json({ success: true, message: "Created successfully", data: doc });
  };

  const update = async (req, res) => {
    const body = { ...req.body };
    delete body.pharmacyId;
    const doc = await Model.findOneAndUpdate(
      { _id: req.params.id, pharmacyId: req.pharmacyId },
      { $set: body },
      { returnDocument: 'after', runValidators: true }
    );
    if (!doc) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }
    return res.status(200).json({ success: true, message: "Updated successfully", data: doc });
  };

  const remove = async (req, res) => {
    const doc = await Model.findOneAndDelete({
      _id: req.params.id,
      pharmacyId: req.pharmacyId,
    });
    if (!doc) {
      return res.status(404).json({ success: false, message: "Record not found" });
    }
    return res.status(200).json({ success: true, message: "Deleted successfully", data: doc });
  };

  return { getAll, getOne, create, update, remove };
};
