const LIMITS = { name: 100, email: 150, department: 80, position: 80 };

function validateEmployee(body) {
  const value = {};
  const problems = [];
  for (const [field, max] of Object.entries(LIMITS)) {
    const text = typeof body?.[field] === 'string' ? body[field].trim() : '';
    if (!text) problems.push(`${field} is required`);
    else if (text.length > max) problems.push(`${field} must be at most ${max} characters`);
    value[field] = text;
  }
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) problems.push('email is not valid');
  return { value, problems };
}

module.exports = { validateEmployee };
