export function computeAgeInfo(dateOfBirth, fallbackAgeDisplay = '') {
  if (!dateOfBirth) {
    return {
      months: null,
      label: fallbackAgeDisplay || 'Age not specified',
      groupLabel: 'Young child',
    };
  }

  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) {
    return {
      months: null,
      label: fallbackAgeDisplay || 'Age not specified',
      groupLabel: 'Young child',
    };
  }

  const now = new Date();
  let months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
  if (now.getDate() < dob.getDate()) {
    months -= 1;
  }
  months = Math.max(0, months);

  let label;
  if (months < 12) {
    label = `${months} month${months === 1 ? '' : 's'}`;
  } else {
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    label =
      remMonths > 0
        ? `${years} yr${years === 1 ? '' : 's'} ${remMonths} mo`
        : `${years} yr${years === 1 ? '' : 's'}`;
  }

  let groupLabel = 'Early childhood (3–6 years)';
  if (months < 6) groupLabel = 'Infant (0–6 months)';
  else if (months < 12) groupLabel = 'Infant (6–12 months)';
  else if (months < 24) groupLabel = 'Toddler (1–2 years)';
  else if (months < 36) groupLabel = 'Toddler (2–3 years)';
  else if (months > 72) groupLabel = 'School-age child (6+ years)';

  return { months, label, groupLabel };
}

export function generateChildCode() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const ts = Date.now().toString().slice(-3);
  return `PS-${year}-${rand}${ts}`;
}
