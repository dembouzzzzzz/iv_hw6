import { groups } from "d3";

export function getNodes({ rawData }) {
    if (!rawData || rawData.length === 0) return [];

    const nodes = [];

    // Heart Disease
    const heartDiseaseGroup = groups(rawData, d => d.heart_disease).find(g => g[0] === "1");
    if (heartDiseaseGroup) {
        nodes.push({ name: "heartDisease", value: heartDiseaseGroup[1].length });
    } else {
        nodes.push({ name: "heartDisease", value: 0 });
    }

    // Married
    const marriedGroups = groups(rawData, d => d.ever_married);
    const everMarried = marriedGroups.find(g => g[0] === "Yes");
    const neverMarried = marriedGroups.find(g => g[0] === "No");
    nodes.push({ name: "ever_married", value: everMarried ? everMarried[1].length : 0 });
    nodes.push({ name: "never_married", value: neverMarried ? neverMarried[1].length : 0 });

    // Hypertension
    const hypertensionGroup = groups(rawData, d => d.hypertension).find(g => g[0] === "1");
    if (hypertensionGroup) {
        nodes.push({ name: "hypertension", value: hypertensionGroup[1].length });
    } else {
        nodes.push({ name: "hypertension", value: 0 });
    }

    // Gender
    const genderGroups = groups(rawData, d => d.gender);
    const male = genderGroups.find(g => g[0] === "Male");
    const female = genderGroups.find(g => g[0] === "Female");
    nodes.push({ name: "male", value: male ? male[1].length : 0 });
    nodes.push({ name: "female", value: female ? female[1].length : 0 });

    // Stroke
    const strokeGroup = groups(rawData, d => d.stroke).find(g => g[0] === "1");
    if (strokeGroup) {
        nodes.push({ name: "stroke", value: strokeGroup[1].length });
    } else {
        nodes.push({ name: "stroke", value: 0 });
    }

    return nodes;
}
