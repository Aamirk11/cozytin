function renderCozyReview(review) {
  const article = document.createElement('article');
  article.className = 'customer-review';
  const rating = document.createElement('div');
  rating.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
  rating.setAttribute('aria-label', review.rating + ' out of 5 stars');
  const name = document.createElement('strong');
  name.textContent = review.name;
  const text = document.createElement('p');
  text.textContent = review.text;
  article.append(rating, text, name);
  return article;
}

document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('customer-reviews');
  const status = document.getElementById('review-status');
  async function loadReviews() {
    try {
      const response = await fetch('/api/reviews');
      if (!response.ok) throw new Error();
      const reviews = await response.json();
      list.replaceChildren(...reviews.map(renderCozyReview));
      if (!reviews.length) list.textContent = 'Be the first to share your Cozy Tin experience.';
    } catch {
      list.textContent = 'Reviews are temporarily unavailable. Please check back soon.';
    }
  }
  document.getElementById('review-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Sending your review…';
    try {
      const data = Object.fromEntries(new FormData(form));
      data.rating = Number(data.rating);
      const response = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to submit. Please try again.');
      status.textContent = 'Thank you! Your review is now published.';
      form.reset();
      await loadReviews();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  await loadReviews();
});
