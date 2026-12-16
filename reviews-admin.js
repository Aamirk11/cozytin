const ownerForm = document.getElementById('owner-login');
const adminStatus = document.getElementById('admin-status');
const pendingList = document.getElementById('pending-reviews');

async function reviewRequest(options = {}) {
  const response = await fetch('/api/reviews?pending=1', {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + document.getElementById('owner-token').value }
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to load reviews.');
  return result;
}

async function loadPendingReviews() {
  pendingList.replaceChildren();
  const reviews = await reviewRequest();
  adminStatus.textContent = reviews.length ? reviews.length + ' pending reviews' : 'No pending reviews.';
  reviews.forEach(review => {
    const article = document.createElement('article');
    article.className = 'customer-review';
    const heading = document.createElement('h2');
    heading.textContent = review.name + ' · ' + review.rating + '/5';
    const content = document.createElement('p');
    content.textContent = review.text;
    article.append(heading, content);
    ['approve', 'reject'].forEach(action => {
      const button = document.createElement('button');
      button.textContent = action === 'approve' ? 'Approve & publish' : 'Reject';
      button.onclick = async () => {
        article.querySelectorAll('button').forEach(control => { control.disabled = true; });
        try {
          await reviewRequest({ method: 'PATCH', body: JSON.stringify({ id: review.id, action }) });
          await loadPendingReviews();
        } catch (error) {
          adminStatus.textContent = error.message;
          article.querySelectorAll('button').forEach(control => { control.disabled = false; });
        }
      };
      article.appendChild(button);
    });
    pendingList.appendChild(article);
  });
}

ownerForm.addEventListener('submit', async event => {
  event.preventDefault();
  adminStatus.textContent = 'Loading…';
  try { await loadPendingReviews(); } catch (error) { adminStatus.textContent = error.message; }
});
