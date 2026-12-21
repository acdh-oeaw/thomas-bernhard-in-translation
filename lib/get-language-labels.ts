import { getExtracted } from "next-intl/server";

/**
 * Language codes are provided by the search index, so there may not be a label for every one.
 */
export async function getLanguageLabels(): Promise<Partial<Record<string, string>>> {
	const t = await getExtracted();

	return {
		sq: t("Albanian"),
		ar: t("Arabic"),
		az: t("Azerbaijani"),
		eu: t("Basque"),
		bg: t("Bulgarian"),
		ca: t("Catalan"),
		zh_hans: t("Chinese (Simplified)"),
		hr: t("Croatian"),
		cs: t("Czech"),
		da: t("Danish"),
		nl: t("Dutch"),
		en: t("English"),
		et: t("Estonian"),
		fa: t("Farsi"),
		fi: t("Finnish"),
		fr: t("French"),
		gl: t("Galician"),
		ka: t("Georgian"),
		el: t("Greek"),
		he: t("Hebrew"),
		hu: t("Hungarian"),
		is: t("Icelandic"),
		it: t("Italian"),
		ja: t("Japanese"),
		ko: t("Korean"),
		lt: t("Lithuanian"),
		mk: t("Macedonian"),
		no: t("Norwegian"),
		pl: t("Polish"),
		pt_pt: t("Portuguese"),
		pt_br: t("Portuguese (Brazil)"),
		ro: t("Romanian"),
		ru: t("Russian"),
		sr: t("Serbian"),
		sk: t("Slovak"),
		sl: t("Slovenian"),
		es: t("Spanish"),
		sv: t("Swedish"),
		tr: t("Turkish"),
		uk: t("Ukrainian"),
		ur: t("Urdu"),
		vi: t("Vietnamese"),
	};
}
