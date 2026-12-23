import { Example, type ExampleType } from '../models/example-model.js';

export const ExampleService = {
  async create(data: { name: string; description?: string }): Promise<ExampleType> {
    if (!data.name || data.name.trim().length === 0) {
      throw new Error('Name is required');
    }

    return Example.create({
      name: data.name.trim(),
      description: data.description?.trim(),
      status: 'active',
    });
  },

  async getById(id: string): Promise<ExampleType | null> {
    if (!id) {
      throw new Error('ID is required');
    }
    return Example.findOne({ _id: id });
  },

  async getActive(): Promise<ExampleType[]> {
    return Example.find({ status: 'active' });
  },

  async updateStatus(id: string, status: 'active' | 'inactive') {
    const existing = await Example.findOne({ _id: id });
    if (!existing) {
      throw new Error('Example not found');
    }
    return Example.update(id, { status });
  },

  async deactivate(id: string) {
    return this.updateStatus(id, 'inactive');
  },

  async delete(id: string) {
    const existing = await Example.findOne({ _id: id });
    if (!existing) {
      throw new Error('Example not found');
    }
    return Example.delete(id);
  },
};
