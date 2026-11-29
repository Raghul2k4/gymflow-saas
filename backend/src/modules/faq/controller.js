const faqService = require('./service');
const { ApiResponse, AppError } = require('../../common/utils');

const createFAQController = async (req, res, next) => {
  try {
    const { question, answer, category, isGlobal, order } = req.body;

    if (!question || !answer) {
      throw new AppError('Question and answer are required', 400);
    }

    const faq = await faqService.createFAQ({
      gymId: req.user.gymId,
      question,
      answer,
      category: category || 'general',
      isGlobal: isGlobal || false,
      order: order || 0,
    });

    res.status(201).json(
      ApiResponse.success(faq, 'FAQ created successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getFAQsController = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filters = {};
    if (category) filters.category = category;

    const faqs = await faqService.getFAQs(req.user.gymId, filters);

    res.status(200).json(
      ApiResponse.success(faqs, 'FAQs fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const getFAQByIdController = async (req, res, next) => {
  try {
    const faq = await faqService.getFAQById(req.params.id);

    res.status(200).json(
      ApiResponse.success(faq, 'FAQ fetched successfully')
    );
  } catch (error) {
    next(error);
  }
};

const updateFAQController = async (req, res, next) => {
  try {
    const faq = await faqService.updateFAQ(req.params.id, req.body);

    res.status(200).json(
      ApiResponse.success(faq, 'FAQ updated successfully')
    );
  } catch (error) {
    next(error);
  }
};

const deleteFAQController = async (req, res, next) => {
  try {
    await faqService.deleteFAQ(req.params.id);

    res.status(200).json(
      ApiResponse.success(null, 'FAQ deleted successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createFAQController,
  getFAQsController,
  getFAQByIdController,
  updateFAQController,
  deleteFAQController,
};
