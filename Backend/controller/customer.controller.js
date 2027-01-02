import Customer from "../modules/customer.model.js";
import { createCrudController } from "../utils/crudFactory.js";

const base = createCrudController(Customer, {
  searchFields: ["name", "phone", "email"],
  defaultSort: { createdAt: -1 },
});

export const getCustomers = base.getAll;
export const getCustomer = base.getOne;
export const createCustomer = base.create;
export const updateCustomer = base.update;
export const deleteCustomer = base.remove;
