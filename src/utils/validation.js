export function validateWithZod(schema, payload) {
  const result = schema.safeParse(payload);
  if (result.success) {
    return {
      success: true,
      data: result.data,
      errors: {},
      firstError: null,
    };
  }

  const errors = {};
  for (const issue of result.error.issues) {
    const fullPath = issue.path.length
      ? issue.path.map(String).join('.')
      : '_form';
    const topField = issue.path.length ? String(issue.path[0]) : '_form';

    if (!errors[fullPath]) {
      errors[fullPath] = issue.message;
    }
    if (!errors[topField]) {
      errors[topField] = issue.message;
    }
  }

  return {
    success: false,
    data: null,
    errors,
    firstError: result.error.issues[0]?.message || 'Please check the form fields.',
  };
}
