const FAQ = require('./model');
const AppError = require('../../common/utils/AppError');

const createFAQ = async (data) => {
  const faq = await FAQ.create(data);
  return faq;
};

const getFAQs = async (gymId, filters = {}) => {
  const query = {
    isActive: true,
    $or: [
      { gymId },
      { isGlobal: true },
    ],
  };

  if (filters.category) query.category = filters.category;

  const faqs = await FAQ.find(query).sort({ order: 1, createdAt: -1 });

  return faqs;
};

const getFAQById = async (faqId) => {
  const faq = await FAQ.findById(faqId);

  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  return faq;
};

const updateFAQ = async (faqId, updateData) => {
  const faq = await FAQ.findByIdAndUpdate(faqId, updateData, { new: true, runValidators: true });

  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  return faq;
};

const deleteFAQ = async (faqId) => {
  const faq = await FAQ.findByIdAndDelete(faqId);

  if (!faq) {
    throw new AppError('FAQ not found', 404);
  }

  return faq;
};

module.exports = {
  createFAQ,
  getFAQs,
  getFAQById,
  updateFAQ,
  deleteFAQ,
};
