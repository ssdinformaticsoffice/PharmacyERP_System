import Category from "../modules/category.model.js";
import { createCrudController } from "../utils/crudFactory.js";

const base = createCrudController(Category, {
  searchFields: ["name", "description"],
  defaultSort: { name: 1 },
});

export const getCategories = base.getAll;
export const getCategory = base.getOne;
export const createCategory = base.create;
export const updateCategory = base.update;
export const deleteCategory = base.remove;
