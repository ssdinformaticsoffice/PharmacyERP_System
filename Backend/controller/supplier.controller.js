import Supplier from "../modules/supplier.model.js";
import { createCrudController } from "../utils/crudFactory.js";

const base = createCrudController(Supplier, {
  searchFields: ["name", "phone", "email", "gstNumber"],
  defaultSort: { name: 1 },
});

export const getSuppliers = base.getAll;
export const getSupplier = base.getOne;
export const createSupplier = base.create;
export const updateSupplier = base.update;
export const deleteSupplier = base.remove;
