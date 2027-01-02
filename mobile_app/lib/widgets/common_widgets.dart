// MR-BODY — ودجت مشتركة: بطاقات إحصائيات، رسوم بيانية، تنسيق تواريخ عربية
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../core/theme.dart';
import '../models/models.dart';

// ---------- تنسيق التواريخ والأرقام بالعربية ----------

const _arabicMonths = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

String toArabicDigits(String input) {
  const western = '0123456789';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  final buffer = StringBuffer();
  for (final ch in input.split('')) {
    final i = western.indexOf(ch);
    buffer.write(i >= 0 ? arabic[i] : ch);
  }
  return buffer.toString();
}

String formatDateAr(String? iso) {
  if (iso == null || iso.isEmpty) return '—';
  final d = DateTime.tryParse(iso);
  if (d == null) return iso;
  return toArabicDigits('${d.day} ${_arabicMonths[d.month - 1]} ${d.year}');
}

String formatDateShortAr(String? iso) {
  if (iso == null || iso.isEmpty) return '—';
  final d = DateTime.tryParse(iso);
  if (d == null) return iso;
  return toArabicDigits('${d.day} ${_arabicMonths[d.month - 1]}');
}

String formatBytes(int? bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return '$bytes B';
  if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
  return '${(bytes / (1024 * 1024)).toStringAsFixed(2)} MB';
}

Color gradeColor(double pct) {
  if (pct >= 90) return AppColors.gold;
  if (pct >= 75) return AppColors.ChemBright;
  if (pct >= 60) return AppColors.amber;
  return AppColors.danger;
}

// ---------- ودجت ----------

class SectionTitle extends StatelessWidget {
  final String title;
  final IconData? icon;
  const SectionTitle(this.title, {super.key, this.icon});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 20, bottom: 10),
      child: Row(
        children: [
          if (icon != null) ...[
            Icon(icon, color: AppColors.brand800, size: 20),
            const SizedBox(width: 8),
          ],
          Text(
            title,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: AppColors.brand900,
                ),
          ),
        ],
      ),
    );
  }
}

class StatCard extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color? color;
  const StatCard({super.key, required this.label, required this.value, required this.icon, this.color});

  @override
  Widget build(BuildContext context) {
    final c = color ?? AppColors.brand800;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CircleAvatar(
              backgroundColor: c.withOpacity(0.12),
              child: Icon(icon, color: c, size: 22),
            ),
            const SizedBox(height: 10),
            Text(
              toArabicDigits(value),
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: AppColors.charcoal,
                  ),
            ),
            Text(label, style: Theme.of(context).textTheme.bodySmall?.copyWith(color: AppColors.charcoal.withOpacity(0.6))),
          ],
        ),
      ),
    );
  }
}

class StatusChip extends StatelessWidget {
  final String label;
  final Color color;
  const StatusChip({super.key, required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Chip(
      label: Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
      backgroundColor: color.withOpacity(0.12),
      side: BorderSide(color: color.withOpacity(0.4)),
      visualDensity: VisualDensity.compact,
    );
  }
}

Color homeworkStatusColor(HomeworkStatus status) {
  switch (status) {
    case HomeworkStatus.reviewed:
      return AppColors.ChemBright;
    case HomeworkStatus.submitted:
      return AppColors.gold;
    case HomeworkStatus.late:
      return AppColors.danger;
    case HomeworkStatus.pending:
      return AppColors.amber;
  }
}

Color attendanceStatusColor(AttendanceStatus status) {
  switch (status) {
    case AttendanceStatus.present:
      return AppColors.ChemBright;
    case AttendanceStatus.late:
      return AppColors.amber;
    case AttendanceStatus.absent:
      return AppColors.danger;
    case AttendanceStatus.excused:
      return AppColors.gold;
  }
}

class EmptyState extends StatelessWidget {
  final String message;
  final IconData icon;
  const EmptyState({super.key, required this.message, this.icon = Icons.inbox_outlined});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 56, color: AppColors.charcoal.withOpacity(0.3)),
            const SizedBox(height: 12),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(color: AppColors.charcoal.withOpacity(0.6)),
            ),
          ],
        ),
      ),
    );
  }
}

// شريط نسبة مئوية
class PercentBar extends StatelessWidget {
  final double percent; // 0-100
  final Color? color;
  const PercentBar({super.key, required this.percent, this.color});

  @override
  Widget build(BuildContext context) {
    final p = percent.clamp(0, 100).toDouble() / 100;
    final c = color ?? gradeColor(percent);
    return ClipRRect(
      borderRadius: BorderRadius.circular(999),
      child: LinearProgressIndicator(
        value: p,
        minHeight: 10,
        backgroundColor: AppColors.charcoal.withOpacity(0.08),
        valueColor: AlwaysStoppedAnimation<Color>(c),
      ),
    );
  }
}

// رسم أعمدة بسيط للدرجات (بدون مكتبات خارجية)
class GradesBarChart extends StatelessWidget {
  final List<double> values; // 0-100
  final List<String> labels;
  const GradesBarChart({super.key, required this.values, required this.labels});

  @override
  Widget build(BuildContext context) {
    if (values.isEmpty) return const EmptyState(message: 'لا توجد درجات بعد', icon: Icons.bar_chart_outlined);
    return SizedBox(
      height: 180,
      child: CustomPaint(
        painter: _BarChartPainter(values: values, labels: labels),
      ),
    );
  }
}

class _BarChartPainter extends CustomPainter {
  final List<double> values;
  final List<String> labels;
  _BarChartPainter({required this.values, required this.labels});

  @override
  void paint(Canvas canvas, Size size) {
    final n = values.length;
    if (n == 0) return;
    final chartHeight = size.height - 28;
    final slot = size.width / n;
    final barWidth = math.min(34.0, slot * 0.55);
    final gridPaint = Paint()
      ..color = AppColors.charcoal.withOpacity(0.08)
      ..strokeWidth = 1;
    final labelStyle = TextPainter(
      textDirection: TextDirection.rtl,
      textAlign: TextAlign.center,
    );

    for (var i = 0; i <= 4; i++) {
      final y = chartHeight - (chartHeight * i / 4);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    for (var i = 0; i < n; i++) {
      final v = values[i].clamp(0, 100).toDouble();
      final h = chartHeight * (v / 100);
      final x = slot * i + (slot - barWidth) / 2;
      final y = chartHeight - h;
      final paint = Paint()..color = gradeColor(v);
      final rect = RRect.fromRectAndRadius(
        Rect.fromLTWH(x, y, barWidth, h),
        const Radius.circular(6),
      );
      canvas.drawRRect(rect, paint);

      labelStyle.text = TextSpan(
        text: toArabicDigits('${v.round()}'),
        style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.charcoal),
      );
      labelStyle.layout(maxWidth: slot);
      labelStyle.paint(canvas, Offset(x - (slot - barWidth) / 2, y - 16));

      if (i < labels.length) {
        labelStyle.text = TextSpan(
          text: labels[i],
          style: TextStyle(fontSize: 9, color: AppColors.charcoal.withOpacity(0.6)),
        );
        labelStyle.layout(maxWidth: slot);
        labelStyle.paint(canvas, Offset(slot * i, chartHeight + 6));
      }
    }
  }

  @override
  bool shouldRepaint(covariant _BarChartPainter oldDelegate) =>
      oldDelegate.values != values || oldDelegate.labels != labels;
}

// بطاقة إعلان
class AnnouncementCard extends StatelessWidget {
  final Announcement announcement;
  const AnnouncementCard({super.key, required this.announcement});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: announcement.urgent ? const Color(0xFFFFF7ED) : Colors.white,
      child: ListTile(
        leading: Icon(
          announcement.urgent ? Icons.priority_high : Icons.campaign_outlined,
          color: announcement.urgent ? AppColors.danger : AppColors.brand800,
        ),
        title: Text(announcement.title, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(announcement.body),
        trailing: Text(
          formatDateShortAr(announcement.createdAt),
          style: TextStyle(fontSize: 11, color: AppColors.charcoal.withOpacity(0.5)),
        ),
      ),
    );
  }
}
