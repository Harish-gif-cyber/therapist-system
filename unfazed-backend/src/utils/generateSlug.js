/**
 * Generates a clean URL slug from a therapist's name
 * e.g., "Dr. Aditi Sharma, Ph.D." -> "dr-aditi-sharma"
 */
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\./g, '') // remove periods e.g. Dr. -> dr
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

/**
 * Validates and ensures slug is unique against the Therapist collection
 */
async function generateUniqueSlug(name, TherapistModel, existingId = null) {
  let baseSlug = slugify(name);
  if (!baseSlug) {
    baseSlug = 'therapist';
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (existingId) {
      query._id = { $ne: existingId };
    }

    const existing = await TherapistModel.findOne(query);
    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

module.exports = {
  slugify,
  generateUniqueSlug,
};
