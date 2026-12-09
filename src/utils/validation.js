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
    const field = issue.path[0] ? String(issue.path[0]) : '_form';
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }

  return {
    success: false,
    data: null,
    errors,
    firstError: result.error.issues[0]?.message || 'Please check the form fields.',
  };
}
