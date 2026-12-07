const topics: [string, string[]][] = [
  ["독도", ["독도", "안용복"]],
  ["크리스마스", ["크리스마스", "산타", "루돌프"]],
  ["진로·직업", ["진로", "직업", "꿈", "롤모델", "경찰", "스포츠선수", "운동선수"]],
  ["다문화", ["다문화", "세계", "랜드마크", "일본", "중국", "이집트"]],
  ["환경", ["환경", "지구", "지구온난화", "탄소중립"]],
  ["우주", ["우주", "태양계", "행성", "자전", "공전"]],
  ["안전", ["안전", "화재", "소방", "식중독", "교통", "생존수영", "수영"]],
  ["한글", ["한글", "세종대왕", "자음과모음"]],
  ["우리나라·역사", ["우리나라", "우리나", "역사", "태극기", "광복절", "독립운동", "호국보훈", "나라사랑", "문화재", "문화유산"]],
  ["전통문화", ["전통", "민속놀이", "한복", "민화"]],
  ["명절", ["명절", "설날", "추석", "한가위"]],
  ["새해", ["새해", "달력", "십이지신"]],
  ["독서", ["독서", "책", "도서관"]],
  ["우리동네", ["우리동네", "마을"]],
  ["가을", ["가을", "단풍", "농사", "추수"]],
  ["여름", ["여름"]],
  ["겨울", ["겨울"]]
];

export function getMonthKeywords(materials: { tags?: string[] | null }[]) {
  const counts = new Map<string, number>();
  for (const material of materials) {
    const tags = (material.tags ?? []).map(tag => tag.trim().normalize("NFC")).filter(Boolean);
    const labels = new Set<string>();
    for (const tag of tags) {
      const key = tag.replace(/\s/g, "").toLowerCase();
      if (["계절", "초등", "유치", "유치부", "저학년", "고학년"].includes(key)) continue;
      // A topic counts once per PPT, regardless of how many synonymous tags it has.
      const topic = topics.find(([, aliases]) => aliases.some(alias => key === alias || (alias.length >= 2 && key.startsWith(alias))));
      labels.add(topic?.[0] ?? tag);
    }
    labels.forEach(label => counts.set(label, (counts.get(label) ?? 0) + 1));
  }
  return Array.from(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko")).slice(0, 4).map(([label]) => label);
}
