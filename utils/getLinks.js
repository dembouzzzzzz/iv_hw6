import { groups } from "d3";

export function getLinks({ rawData }) {
    if (!rawData || rawData.length === 0) return [];

    const links = [];

    const getCount = (attr1, val1, attr2, val2) => {
        return rawData.filter(d => d[attr1] === val1 && d[attr2] === val2).length;
    };

    // gender <-> heartDisease
    links.push({ source: "male", target: "heartDisease", value: getCount("gender", "Male", "heart_disease", "1") });
    links.push({ source: "female", target: "heartDisease", value: getCount("gender", "Female", "heart_disease", "1") });

    // heartDisease <-> stroke
    links.push({ source: "heartDisease", target: "stroke", value: getCount("heart_disease", "1", "stroke", "1") });

    // heartDisease <-> hypertension
    links.push({ source: "heartDisease", target: "hypertension", value: getCount("heart_disease", "1", "hypertension", "1") });

    // heartDisease <-> married
    links.push({ source: "heartDisease", target: "ever_married", value: getCount("heart_disease", "1", "ever_married", "Yes") });
    links.push({ source: "heartDisease", target: "never_married", value: getCount("heart_disease", "1", "ever_married", "No") });

    // stroke <-> gender
    links.push({ source: "stroke", target: "male", value: getCount("stroke", "1", "gender", "Male") });
    links.push({ source: "stroke", target: "female", value: getCount("stroke", "1", "gender", "Female") });

    // stroke <-> hypertension
    links.push({ source: "stroke", target: "hypertension", value: getCount("stroke", "1", "hypertension", "1") });

    // stroke <-> married
    links.push({ source: "stroke", target: "ever_married", value: getCount("stroke", "1", "ever_married", "Yes") });
    links.push({ source: "stroke", target: "never_married", value: getCount("stroke", "1", "ever_married", "No") });

    // hypertension <-> gender
    links.push({ source: "hypertension", target: "male", value: getCount("hypertension", "1", "gender", "Male") });
    links.push({ source: "hypertension", target: "female", value: getCount("hypertension", "1", "gender", "Female") });

    // hypertension <-> married
    links.push({ source: "hypertension", target: "ever_married", value: getCount("hypertension", "1", "ever_married", "Yes") });
    links.push({ source: "hypertension", target: "never_married", value: getCount("hypertension", "1", "ever_married", "No") });

    return links.filter(l => l.value > 0);
}
