import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from datetime import datetime
from app.services.ai_service import sanitize_ai_text


def generate_pdf_report(analysis_dict: dict) -> bytes:
    """Generate professional PDF risk intelligence briefing with real analysis telemetry and Keccak-256 proof."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0284c7")
    )
    subtitle_style = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#64748b")
    )
    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=14,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#334155")
    )
    bold_label = ParagraphStyle(
        'BoldLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#1e293b")
    )
    cell_style = ParagraphStyle(
        'CellVal',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#334155")
    )

    elements = []

    elements.append(Paragraph("DeFiShield AI — Risk Intelligence Briefing", title_style))
    analysis_id = str(analysis_dict.get('analysis_id', 'N/A'))
    created_at = analysis_dict.get('created_at', datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'))
    elements.append(Paragraph(
        f"Audit Reference ID: {analysis_id}  |  Generated: {created_at}  |  Engine: {analysis_dict.get('model_version', 'v1.0.0-xgb-isoforest')}",
        subtitle_style
    ))
    if analysis_dict.get("attestation_hash"):
        elements.append(Paragraph(
            f"Keccak-256 On-Chain Attestation Proof: {analysis_dict['attestation_hash']}",
            subtitle_style
        ))
    elements.append(Spacer(1, 10))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=14))

    cat = str(analysis_dict.get("prediction", "LOW")).upper()
    confidence = float(analysis_dict.get("confidence", 0.95))
    risk_score = float(analysis_dict.get("risk_score", 0))
    health_factor = analysis_dict.get("health_factor")
    hf_str = f"{health_factor:.2f} HF" if health_factor is not None else "N/A"

    cat_color = colors.HexColor("#ef4444") if cat == "CRITICAL" else (
        colors.HexColor("#f97316") if cat == "HIGH" else (
            colors.HexColor("#f59e0b") if cat == "MEDIUM" else colors.HexColor("#10b981")
        )
    )

    table_data = [
        [
            Paragraph("<b>Target Protocol</b>", bold_label),
            Paragraph(str(analysis_dict.get("protocol", "DeFi Core")), cell_style),
            Paragraph("<b>Risk Classification</b>", bold_label),
            Paragraph(f"<b><font color='{cat_color.hexval()}'>{cat}</font></b>", bold_label)
        ],
        [
            Paragraph("<b>Assessed Risk Score</b>", bold_label),
            Paragraph(f"<b>{risk_score:.1f}</b> / 100", cell_style),
            Paragraph("<b>Model Confidence</b>", bold_label),
            Paragraph(f"{confidence*100:.1f}%", cell_style)
        ],
        [
            Paragraph("<b>Target Wallet</b>", bold_label),
            Paragraph(str(analysis_dict.get("wallet_address", "0x..."))[:20] + "...", cell_style),
            Paragraph("<b>Solvency Health Factor</b>", bold_label),
            Paragraph(hf_str, cell_style)
        ],
        [
            Paragraph("<b>Transaction Hash</b>", bold_label),
            Paragraph(str(analysis_dict.get("transaction_hash", "0x..."))[:20] + "...", cell_style),
            Paragraph("<b>Transaction Volume</b>", bold_label),
            Paragraph(f"${float(analysis_dict.get('amount', 0)):,.2f}" if analysis_dict.get('amount') else "N/A", cell_style)
        ]
    ]

    t = Table(table_data, colWidths=[120, 145, 120, 145])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    elements.append(t)
    elements.append(Spacer(1, 14))

    elements.append(Paragraph("Executive Risk Assessment & Technical Drivers", section_heading))
    explanation = analysis_dict.get("explanation", "Standard operational parameters observed.")
    clean_explanation = sanitize_ai_text(explanation)
    for paragraph in clean_explanation.split("\n\n"):
        p_clean = paragraph.strip()
        if p_clean:
            elements.append(Paragraph(p_clean.replace("\n", "<br/>"), body_style))
            elements.append(Spacer(1, 4))
    elements.append(Spacer(1, 10))

    shap_vals = analysis_dict.get("shap_values")
    if shap_vals and isinstance(shap_vals, dict):
        elements.append(Paragraph("SHAP Machine Learning Feature Attributions", section_heading))
        shap_rows = [[
            Paragraph("<b>Feature Parameter</b>", bold_label),
            Paragraph("<b>SHAP Weight Contribution</b>", bold_label),
            Paragraph("<b>Directional Risk Impact</b>", bold_label)
        ]]
        for feat, val in list(shap_vals.items())[:6]:
            val_f = float(val)
            dir_impact = "Elevates Risk" if val_f > 0 else "Mitigates Risk"
            impact_color = colors.HexColor("#b91c1c") if val_f > 0 else colors.HexColor("#15803d")
            shap_rows.append([
                Paragraph(feat.replace("_", " ").title(), cell_style),
                Paragraph(f"{val_f:+.3f}", cell_style),
                Paragraph(f"<font color='{impact_color.hexval()}'>{dir_impact}</font>", cell_style)
            ])
        shap_table = Table(shap_rows, colWidths=[200, 160, 170])
        shap_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#f1f5f9")),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
        ]))
        elements.append(shap_table)
        elements.append(Spacer(1, 12))

    risk_factors = analysis_dict.get("risk_factors")
    if risk_factors and isinstance(risk_factors, list):
        elements.append(Paragraph("Identified Risk Factors", section_heading))
        for rf in risk_factors:
            if isinstance(rf, dict):
                fname = rf.get("factor", "Factor")
                fdesc = rf.get("description", "")
                elements.append(Paragraph(f"• <b>{fname}</b>: {fdesc}", body_style))
                elements.append(Spacer(1, 3))
        elements.append(Spacer(1, 10))

    elements.append(Paragraph("Strategic Action Plan & Recommended Countermeasures", section_heading))
    actions = analysis_dict.get("recommended_actions", ["Maintain routine monitoring of position oracle feeds."])
    for act in actions:
        elements.append(Paragraph(f"• {act}", body_style))
        elements.append(Spacer(1, 3))
    elements.append(Spacer(1, 14))

    disclaimer = ("DISCLAIMER: This document is an analytical intelligence forecast generated by DeFiShield AI machine learning "
                  "and static analysis models. It is intended for technical security auditing and risk monitoring purposes only. "
                  "It does not constitute financial, investment, or legal advice. Smart contracts and decentralized finance "
                  "protocols inherently carry economic volatility and systemic exploit risks.")
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#cbd5e1"), spaceAfter=8))
    elements.append(Paragraph(disclaimer, ParagraphStyle('Disclaimer', parent=styles['Italic'], fontName='Helvetica-Oblique', fontSize=7.5, leading=10, textColor=colors.HexColor("#94a3b8"))))

    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
