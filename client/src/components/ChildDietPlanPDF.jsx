import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

const COLORS = {
  orange: '#F97316',
  orangeLight: '#FFF7ED',
  green: '#166534',
  greenLight: '#F0FDF4',
  charcoal: '#1E293B',
  slate: '#475569',
  muted: '#64748B',
  border: '#E2E8F0',
  warmBg: '#FAF9F6',
  amberBg: '#FFFBEB',
  amberBorder: '#FDE68A',
  amberText: '#92400E',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  page: {
    size: 'A4',
    backgroundColor: COLORS.white,
    paddingTop: 28,
    paddingBottom: 46,
    paddingHorizontal: 32,
    fontFamily: 'Helvetica',
    fontSize: 9.5,
    color: COLORS.charcoal,
  },
  // A. Header
  headerContainer: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.orange,
    paddingBottom: 12,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  brandTitle: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.green,
    letterSpacing: 0.3,
  },
  brandTagline: {
    fontSize: 8.5,
    color: COLORS.orange,
    fontFamily: 'Helvetica-Bold',
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  docTitle: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.charcoal,
  },
  headerMeta: {
    fontSize: 8,
    color: COLORS.muted,
    marginTop: 2,
  },
  // Section Headings
  section: {
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.green,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 4,
    marginBottom: 8,
  },
  // B. Child Info Grid
  infoCard: {
    backgroundColor: COLORS.warmBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 10,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  infoRowLast: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  infoCell: {
    flex: 1,
    paddingRight: 8,
  },
  infoLabel: {
    fontSize: 7.5,
    color: COLORS.muted,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
    marginBottom: 1.5,
  },
  infoValue: {
    fontSize: 9.5,
    color: COLORS.charcoal,
    fontFamily: 'Helvetica-Bold',
  },
  // C. Nutrition Overview
  overviewBox: {
    backgroundColor: COLORS.greenLight,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.green,
    padding: 9,
    borderRadius: 4,
    gap: 4,
  },
  overviewLine: {
    fontSize: 9,
    lineHeight: 1.4,
    color: COLORS.charcoal,
  },
  boldLabel: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.charcoal,
  },
  // D. Daily Meal Plan Table
  table: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.orange,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tableHeaderText: {
    color: COLORS.white,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  tableRowAlt: {
    backgroundColor: COLORS.warmBg,
  },
  colMeal: {
    width: '18%',
    paddingRight: 6,
  },
  colFood: {
    width: '32%',
    paddingRight: 8,
  },
  colDesc: {
    width: '50%',
  },
  mealBadgeText: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.green,
    fontSize: 9,
  },
  foodTitle: {
    fontFamily: 'Helvetica-Bold',
    color: COLORS.charcoal,
    fontSize: 9,
    marginBottom: 2,
  },
  foodItems: {
    fontSize: 8,
    color: COLORS.slate,
    lineHeight: 1.35,
  },
  descText: {
    fontSize: 8.5,
    color: COLORS.charcoal,
    lineHeight: 1.4,
  },
  // E. Food Recommendations
  recGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recCard: {
    width: '48.8%',
    backgroundColor: COLORS.warmBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 5,
    padding: 8,
  },
  recTitle: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.orange,
    marginBottom: 3,
  },
  recBody: {
    fontSize: 8.5,
    color: COLORS.charcoal,
    lineHeight: 1.38,
  },
  // F. Important Notes & Disclaimer
  notesBox: {
    backgroundColor: COLORS.amberBg,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
    borderRadius: 5,
    padding: 10,
    gap: 4,
  },
  notesTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.amberText,
    marginBottom: 2,
  },
  notesText: {
    fontSize: 8.5,
    color: '#78350F',
    lineHeight: 1.4,
  },
  disclaimerBox: {
    marginTop: 4,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: COLORS.amberBorder,
  },
  disclaimerText: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: COLORS.amberText,
    lineHeight: 1.35,
  },
  // G. Footer
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 32,
    right: 32,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 7.5,
    color: COLORS.muted,
  },
});

function formatDateDisplay(val) {
  if (!val) return 'Not recorded';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return 'Not recorded';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function ChildDietPlanPDF({ child, plan }) {
  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const mealGroups = [
    { key: 'breakfast', label: 'Breakfast' },
    { key: 'midMorning', label: 'Mid-morning' },
    { key: 'lunch', label: 'Lunch' },
    { key: 'eveningSnacks', label: 'Evening Snack' },
    { key: 'dinner', label: 'Dinner' },
  ];

  const mealRows = [];
  for (const group of mealGroups) {
    const items = Array.isArray(plan?.[group.key]) ? plan[group.key] : [];
    if (items.length === 0 && group.key === 'midMorning') {
      continue;
    }
    if (items.length === 0) {
      mealRows.push({
        meal: group.label,
        title: 'Not specified',
        foods: '',
        description: 'No meal suggestion recorded for this slot.',
      });
    } else {
      items.forEach((item, idx) => {
        mealRows.push({
          meal: idx === 0 ? group.label : '',
          title: item.title || 'Meal Suggestion',
          foods: Array.isArray(item.foods) ? item.foods.join(', ') : '',
          description: item.description || '',
        });
      });
    }
  }

  const localFoodsText =
    Array.isArray(plan?.localFoodsHighlight) && plan.localFoodsHighlight.length > 0
      ? plan.localFoodsHighlight.join(', ')
      : 'Dal, rice, roti, seasonal vegetables, and locally available grains.';

  return (
    <Document
      title={`Balvikas AI Diet Plan - ${child?.name || 'Child'}`}
      author="Balvikas AI"
      subject="Child Nutrition and Diet Plan"
    >
      <Page size="A4" style={styles.page}>
        {/* A. Header */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.brandTitle}>Balvikas AI</Text>
            <Text style={styles.brandTagline}>Smart Growth Monitoring for Every Child</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.docTitle}>Child Nutrition and Diet Plan</Text>
            <Text style={styles.headerMeta}>Report Date: {generatedDate}</Text>
            {child?.centerId ? (
              <Text style={styles.headerMeta}>Anganwadi Centre: {child.centerId}</Text>
            ) : null}
          </View>
        </View>

        {/* B. Child Information */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionHeading}>Child Information</Text>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Child Name</Text>
                <Text style={styles.infoValue}>{child?.name || 'Not recorded'}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Unique Child ID</Text>
                <Text style={styles.infoValue}>{child?.childCode || 'Not recorded'}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoValue}>{formatDateDisplay(child?.dateOfBirth)}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Age / Gender</Text>
                <Text style={styles.infoValue}>
                  {child?.ageLabel || 'Not recorded'} • {child?.gender || 'Unknown'}
                </Text>
              </View>
            </View>
            <View style={styles.infoRowLast}>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Latest Weight</Text>
                <Text style={styles.infoValue}>
                  {child?.latestWeightKg != null ? `${child.latestWeightKg} kg` : 'Not recorded'}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Latest Height</Text>
                <Text style={styles.infoValue}>
                  {child?.latestHeightCm != null ? `${child.latestHeightCm} cm` : 'Not recorded'}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Latest Measurement Date</Text>
                <Text style={styles.infoValue}>
                  {formatDateDisplay(child?.lastMeasurementDate)}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>Age Group</Text>
                <Text style={styles.infoValue}>
                  {plan?.ageGroupLabel || child?.ageGroupLabel || 'Young child'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* C. Nutrition Overview */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionHeading}>Nutrition Overview</Text>
          <View style={styles.overviewBox}>
            <Text style={styles.overviewLine}>
              <Text style={styles.boldLabel}>General Guidance: </Text>
              {plan?.generalGuidanceNote ||
                'Provide balanced, freshly cooked, age-appropriate home meals using locally available ingredients.'}
            </Text>
            <Text style={styles.overviewLine}>
              <Text style={styles.boldLabel}>Dietary Restrictions / Allergies: </Text>
              {plan?.dietaryRestrictions || child?.dietaryRestrictions || 'None recorded'}
            </Text>
            {child?.notes ? (
              <Text style={styles.overviewLine}>
                <Text style={styles.boldLabel}>Important Nutrition Notes: </Text>
                {child.notes}
              </Text>
            ) : null}
          </View>
        </View>

        {/* D. Daily Meal Plan */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Daily Meal Plan</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader} fixed>
              <Text style={[styles.tableHeaderText, styles.colMeal]}>Meal</Text>
              <Text style={[styles.tableHeaderText, styles.colFood]}>Suggested Food</Text>
              <Text style={[styles.tableHeaderText, styles.colDesc]}>Description</Text>
            </View>
            {mealRows.map((row, idx) => (
              <View
                key={`${row.meal}-${idx}`}
                style={[styles.tableRow, idx % 2 === 1 ? styles.tableRowAlt : null]}
                wrap={false}
              >
                <View style={styles.colMeal}>
                  <Text style={styles.mealBadgeText}>{row.meal}</Text>
                </View>
                <View style={styles.colFood}>
                  <Text style={styles.foodTitle}>{row.title}</Text>
                  {row.foods ? <Text style={styles.foodItems}>{row.foods}</Text> : null}
                </View>
                <View style={styles.colDesc}>
                  <Text style={styles.descText}>{row.description}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* E. Food Recommendations */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionHeading}>Food Recommendations</Text>
          <View style={styles.recGrid}>
            <View style={styles.recCard}>
              <Text style={styles.recTitle}>Locally Available Indian Foods</Text>
              <Text style={styles.recBody}>{localFoodsText}</Text>
            </View>
            <View style={styles.recCard}>
              <Text style={styles.recTitle}>Fruits &amp; Vegetables</Text>
              <Text style={styles.recBody}>
                Include seasonal fruits (banana, papaya, guava, mango) and soft cooked vegetables
                (spinach, pumpkin, carrot, bottle gourd) daily.
              </Text>
            </View>
            <View style={styles.recCard}>
              <Text style={styles.recTitle}>Protein-Rich Options</Text>
              <Text style={styles.recBody}>
                Moong/toor dal, mashed chickpeas, rajma, curd, paneer, milk, or eggs/fish where
                culturally accepted and aligned with dietary notes.
              </Text>
            </View>
            <View style={styles.recCard}>
              <Text style={styles.recTitle}>General Hydration Guidance</Text>
              <Text style={styles.recBody}>
                Offer clean, safe drinking water regularly through the day alongside homemade
                buttermilk, dal water, or milk (if age-appropriate and tolerated).
              </Text>
            </View>
          </View>
        </View>

        {/* F. Important Notes */}
        <View style={styles.section} wrap={false}>
          <Text style={styles.sectionHeading}>Important Notes</Text>
          <View style={styles.notesBox}>
            <Text style={styles.notesTitle}>Follow-Up &amp; Caregiver Guidance</Text>
            {child?.followUpRequired ? (
              <Text style={styles.notesText}>
                <Text style={styles.boldLabel}>Follow-up Instruction: </Text>
                {child.followUpReason ||
                  'Child is flagged for worker follow-up check at the Anganwadi centre.'}
              </Text>
            ) : null}
            <Text style={styles.notesText}>
              {plan?.professionalReferralNote ||
                'Consult a qualified healthcare professional, ANM, or doctor whenever growth or health concerns are identified.'}
            </Text>
            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>
                This document provides general nutrition guidance and is not a medical prescription
                or substitute for professional healthcare advice.
              </Text>
            </View>
          </View>
        </View>

        {/* G. Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            Balvikas AI • Generated {generatedDate} • Confidential — For authorized caregiver and
            Anganwadi use.
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
