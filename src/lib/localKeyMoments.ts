import "server-only";

import { readdir } from "fs/promises";
import path from "path";
import { getImageProps } from "next/image";

type KeyMomentMetadata = {
  title?: string;
  caption?: string;
};

export type KeyMomentImage = {
  id: string;
  year: string;
  title: string;
  caption: string;
  src: string;
  /** Resized versions from the Next.js image optimizer. */
  srcSet?: string;
};

export type KeyMomentYearGroup = {
  year: string;
  images: KeyMomentImage[];
};

const KEY_MOMENT_LABEL_OVERRIDES: Record<string, KeyMomentMetadata> = {
  "2018/2338216B-E3B7-4DC0-84F4-140DD26E712A_1_105_c.jpeg": {
    title: "The first season, 2018",
    caption: "Players grouped around the stumps in 2018.",
  },
  "2018/7F765806-2066-48F5-89EE-038560003EAE_1_105_c.jpeg": {
    title: "Under the lights, 2018",
    caption: "Players pose at the wicket under floodlights.",
  },
  "2018/BD07F3AF-3049-4E1B-9317-50F188D84CC1_1_105_c.jpeg": {
    title: "Bowling trophy, 2018",
    caption: "A small trophy of a bowler in action.",
  },
  "2019/368849AB-628F-4739-B190-FB654D9180CB_1_105_c.jpeg": {
    title: "Club awards, 2019",
    caption: "Three Starks Cricket Club award trophies.",
  },
  "2019/81B20D2B-03B6-49C4-9E90-EB0F0A2D7DE8_1_105_c.jpeg": {
    title: "Sharing the trophies, 2019",
    caption: "Players hold up trophies together outdoors.",
  },
  "2019/A55F5B8F-1177-4A35-9E6C-A1070AC39A70_1_105_c.jpeg": {
    title: "Night cricket, 2019",
    caption: "Players around the stumps on a floodlit pitch.",
  },
  "2019/E3512868-4C70-4DA1-BD4E-D88778232B1A_1_105_c.jpeg": {
    title: "Together on the outfield, 2019",
    caption: "Players grouped behind a row of trophies.",
  },
  "2021/2A571D68-B2E4-4C54-8774-6BCAE110D640_1_105_c.jpeg": {
    title: "Team dinner, 2021",
    caption: "Club members around a restaurant table.",
  },
  "2021/5C749E9B-73EF-4047-9977-5BE87F4E04A8_1_105_c.jpeg": {
    title: "Award handover, 2021",
    caption: "Two players in blue Starks kit with a small trophy.",
  },
  "2021/90C915BD-95FF-4144-9B18-6FA4609C6D06_1_105_c.jpeg": {
    title: "The 2021 team",
    caption: "Starks players and friends in blue kit and hoodies.",
  },
  "2021/B060EB65-0F3A-4BD4-A6B0-AA227CBB929E_1_105_c.jpeg": {
    title: "Another one for the shelf, 2021",
    caption: "Two players in blue Starks kit hold a small trophy.",
  },
  "2022/D381B2AB-9D1A-41FA-BB4F-9738BFF39C47.jpeg": {
    title: "Silverware, 2022",
    caption: "A trophy and two club awards on a table.",
  },
  "2022/DB8F1662-3148-4A92-BEB0-DBA8953AB621.jpeg": {
    title: "Award handover, 2022",
    caption: "A player receives a small trophy on the outfield.",
  },
  "2022/DFA579B4-1D93-4542-8364-B58E16F2BE7F_1_105_c.jpeg": {
    title: "Spring blossom, 2022",
    caption: "Three players in green Starks kit under pink blossom.",
  },
  "2022/EE13E450-05E8-42F6-B24F-08BEA025265B.jpeg": {
    title: "Victory sign, 2022",
    caption: "Two players celebrate with a small trophy.",
  },
  "2023/06ED29B2-C313-495B-9E9A-C314784CD9DB_1_105_c.jpeg": {
    title: "Award in gold, 2023",
    caption: "Two players in black and gold kit with a glass award.",
  },
  "2023/491E73C1-37E9-45A2-81C4-858C1255141E_1_105_c.jpeg": {
    title: "Between innings, 2023",
    caption: "A selfie with teammates resting in the shade.",
  },
  "2023/4AC7F60B-14DB-4050-8641-789C8422DBB7_1_105_c.jpeg": {
    title: "The 2023 team",
    caption: "Starks players lined up in black and gold.",
  },
  "2023/6EE439BE-195C-4442-9A66-BFB779A131E3_1_105_c.jpeg": {
    title: "Lined up by the pines, 2023",
    caption: "Starks players in black and gold in front of the trees.",
  },
  "2023/CFB964D3-5216-4B84-BBF9-8CC7C851B07A_1_105_c.jpeg": {
    title: "Handshake, 2023",
    caption: "Two players in black and gold shake hands.",
  },
  "2023/F0F8DA9C-C0D5-4321-8088-9B39D76A8029_1_105_c.jpeg": {
    title: "Evening team photo, 2023",
    caption: "Starks players in black and gold on the grass.",
  },
  "2024/6A0586CF-83BA-4854-B488-275374901A66_1_105_c.jpeg": {
    title: "Team meal, 2024",
    caption: "Players in black and gold around a restaurant table.",
  },
  "2024/809617D5-5BFE-460E-8726-47251787C5B3.jpeg": {
    title: "Trophies in front, 2024",
    caption: "Starks players grouped behind a row of trophies.",
  },
  "2024/B1A04111-E433-48D5-BCA7-91A6837D6F48_1_105_c.jpeg": {
    title: "Trophies on tour, 2024",
    caption: "Three trophies on the roof of a car.",
  },
  "2025/06ED29B2-C313-495B-9E9A-C314784CD9DB_1_105_c.jpeg": {
    title: "Award in gold",
    caption: "Two players in black and gold kit with a glass award.",
  },
  "2025/12C76685-6BCD-4D47-A208-2FCD6656B500_1_105_c.jpeg": {
    title: "Ready to bat, 2025",
    caption: "A Starks batter stands with the bat raised.",
  },
  "2025/8F090F66-8DE3-41BD-AAFA-601A430E3401_1_105_c.jpeg": {
    title: "All-rounder, 2025",
    caption: "A Starks player poster with a trophy.",
  },
  "2025/FB6530B0-B344-41B8-8A5A-5950DB4AB80A_1_105_c.jpeg": {
    title: "Shirt presentation, 2025",
    caption: "Two people hold up a Starks shirt numbered 20.",
  },
  "2026/29F28BF2-9107-4EAD-9C32-D23822F58A3C_1_105_c.jpeg": {
    title: "Bat up, 2026",
    caption: "A Starks batter raises the bat.",
  },
  "2026/502F484D-A957-4B0C-9960-C9EA9424F2CD_1_105_c.jpeg": {
    title: "The 2026 squad",
    caption: "Starks players in the 2026 kit, photographed indoors.",
  },
  "2026/E1A9745C-44BD-49FD-8AA4-0A9C665B8E81_1_105_c.jpeg": {
    title: "New shirts, 2026",
    caption: "Club members hold up the 2026 shirt.",
  },
  "2026/F17E7EF7-A41A-4FD8-B660-1014D3A8CD73_1_105_c.jpeg": {
    title: "The 2026 team",
    caption: "Starks players with bats in the 2026 kit.",
  },
};

const MAX_IMAGES_PER_YEAR = 4;

const GENERIC_TITLES = [
  "Cricket Moment",
  "Matchday Memory",
  "Club Chronicle",
  "On-Field Frame",
  "Starks Archive",
  "Game Day Detail",
  "Cricket Story",
  "Season Memory",
];

const GENERIC_CAPTIONS = [
  "A curated cricket moment from the Starks archive.",
  "A polished frame from the club's visual archive.",
  "One of the timeless images from the Starks collection.",
  "A refined matchday memory from the club archive.",
  "Part of the Starks cricket story in pictures.",
];

const SUPPORTED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".heic"]);

function stableHash(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function genericTitle(year: string, fileName: string) {
  const label = GENERIC_TITLES[stableHash(`${year}:${fileName}`) % GENERIC_TITLES.length];
  return `${year} ${label}`;
}

function genericCaption(year: string, fileName: string) {
  const label = GENERIC_CAPTIONS[stableHash(`${fileName}:${year}`) % GENERIC_CAPTIONS.length];
  return label.replace("the season", `the ${year} season`);
}

function displayMetadata(year: string, fileName: string): Required<KeyMomentMetadata> {
  const override = KEY_MOMENT_LABEL_OVERRIDES[`${year}/${fileName}`] ?? {};
  if (override.title && override.caption) {
    return { title: override.title, caption: override.caption };
  }

  return {
    title: override.title ?? genericTitle(year, fileName),
    caption: override.caption ?? genericCaption(year, fileName),
  };
}

function imageSortValue(fileName: string) {
  const parts = fileName.match(/(\d+)/g);
  return parts?.length ? Number(parts[parts.length - 1]) : Number.MAX_SAFE_INTEGER;
}

export async function getLocalKeyMomentYears(): Promise<KeyMomentYearGroup[]> {
  const rootDirectory = path.join(process.cwd(), "public", "key-moments");

  try {
    const yearEntries = await readdir(rootDirectory, { withFileTypes: true });
    const yearDirectories = yearEntries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((a, b) => Number(b) - Number(a));

    const yearGroups = await Promise.all(
      yearDirectories.map(async (year) => {
        const yearDirectory = path.join(rootDirectory, year);
        const files = await readdir(yearDirectory, { withFileTypes: true });
        const images = files
          .filter((file) => file.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(file.name).toLowerCase()))
          .sort((a, b) => imageSortValue(a.name) - imageSortValue(b.name))
          .slice(0, MAX_IMAGES_PER_YEAR)
          .map((file) => {
            const metadata = displayMetadata(year, file.name);
            const src = `/key-moments/${year}/${encodeURIComponent(file.name)}`;
            const { props } = getImageProps({ src, alt: metadata.title, fill: true, sizes: "25vw" });
            return {
              id: `${year}-${file.name}`,
              year,
              title: metadata.title,
              caption: metadata.caption,
              src,
              srcSet: props.srcSet,
            } satisfies KeyMomentImage;
          });

        return { year, images };
      }),
    );

    return yearGroups.filter((group) => group.images.length > 0);
  } catch {
    return [];
  }
}
