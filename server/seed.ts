import { db } from "../db";
import { massParts, liturgicalObjects } from "@shared/schema";
import type { AgeGroup } from "@shared/schema";

const massPartsData = [
  {
    name: "Introductory Rites",
    order: 1,
    description: "We gather as God's family and prepare to worship",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
    category: "Introduction",
  },
  {
    name: "Entrance Procession",
    order: 2,
    description: "The priest and ministers enter while we sing a hymn",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Greeting",
    order: 3,
    description: "The priest greets us: 'The Lord be with you'",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Penitential Act",
    order: 4,
    description: "We ask God's forgiveness for our sins",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Gloria",
    order: 5,
    description: "We sing glory to God in the highest",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Liturgy of the Word",
    order: 6,
    description: "We listen to God's Word from the Bible",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
    category: "Word",
  },
  {
    name: "First Reading",
    order: 7,
    description: "Usually from the Old Testament, telling God's story",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Responsorial Psalm",
    order: 8,
    description: "We sing or recite a psalm from the Bible",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Second Reading",
    order: 9,
    description: "From the New Testament letters of the Apostles",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Gospel",
    order: 10,
    description: "The most important reading - Jesus' own words and actions",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Homily",
    order: 11,
    description: "The priest explains the readings and how to live them",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Profession of Faith (Creed)",
    order: 12,
    description: "We proclaim what we believe together",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Prayers of the Faithful",
    order: 13,
    description: "We pray for the needs of the Church and world",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Liturgy of the Eucharist",
    order: 14,
    description: "We celebrate Jesus' gift of Himself in Holy Communion",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
    category: "Eucharist",
  },
  {
    name: "Presentation of Gifts",
    order: 15,
    description: "Bread and wine are brought to the altar",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Eucharistic Prayer",
    order: 16,
    description: "The bread and wine become Jesus' Body and Blood",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Consecration",
    order: 17,
    description: "The priest says Jesus' words: 'This is my Body... This is my Blood'",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "The Lord's Prayer",
    order: 18,
    description: "We pray the Our Father together",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Sign of Peace",
    order: 19,
    description: "We offer peace to those around us",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Holy Communion",
    order: 20,
    description: "We receive Jesus in the Eucharist",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Concluding Rites",
    order: 21,
    description: "We are sent forth to love and serve the Lord",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
    category: "Conclusion",
  },
  {
    name: "Final Blessing",
    order: 22,
    description: "The priest blesses us in the name of the Trinity",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Dismissal",
    order: 23,
    description: "We are sent to bring God's love to the world",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
];

const liturgicalObjectsData = [
  {
    name: "Chalice",
    description: "A sacred cup used to hold the Precious Blood of Christ during Mass.",
    funFact: "The chalice is consecrated and used only for the celebration of Mass.",
    imageUrl: "/images/chalice.jpg",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Ciborium",
    description: "A covered vessel that holds the consecrated hosts (the Body of Christ).",
    funFact: "The ciborium is kept in the tabernacle when not in use during Mass.",
    imageUrl: "/images/ciborium.jpg",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Paten",
    description: "A small plate used to hold the priest's host during the consecration.",
    funFact: "The paten is usually made of precious metal like gold or silver.",
    imageUrl: "/images/paten.jpg",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Thurible",
    description: "A metal container used for burning incense during liturgical celebrations.",
    funFact: "The smoke from the incense symbolizes our prayers rising to heaven.",
    imageUrl: "/images/thurible.jpg",
    ageGroups: ["children", "teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Chasuble",
    description: "The outer vestment worn by the priest during Mass, over the alb and stole.",
    funFact: "The color of the chasuble changes with the liturgical season.",
    imageUrl: "/images/chasuble.jpg",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Altar",
    description: "The table where the Eucharistic sacrifice is offered to God.",
    funFact: "The altar represents Christ himself and is the center of our worship.",
    imageUrl: "/images/altar.jpg",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Lectionary",
    description: "The book containing the Scripture readings proclaimed at Mass.",
    funFact: "The Lectionary arranges readings in a three-year cycle for Sundays.",
    imageUrl: "/images/lectionary.jpg",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Monstrance",
    description: "A sacred vessel used to display the Blessed Sacrament for adoration.",
    funFact: "The word 'monstrance' comes from the Latin 'monstrare' meaning 'to show'.",
    imageUrl: "/images/monstrance.jpg",
    ageGroups: ["teens", "young-adults"] as AgeGroup[],
  },
  {
    name: "Cruets",
    description: "Small containers that hold the water and wine for Mass.",
    funFact: "Usually there are two cruets - one for water and one for wine.",
    imageUrl: "/images/cruets.jpg",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Purificator",
    description: "A white linen cloth used to wipe the chalice and paten during Mass.",
    funFact: "The purificator is folded lengthwise with a cross in the middle.",
    imageUrl: "/images/purificator.jpg",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Corporal",
    description: "A square white linen cloth placed on the altar where the chalice and paten rest.",
    funFact: "The name comes from Latin 'corpus' meaning 'body', referring to Christ's Body.",
    imageUrl: "/images/corporal.jpg",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
  {
    name: "Tabernacle",
    description: "The sacred place where the Blessed Sacrament is reserved after Mass.",
    funFact: "A sanctuary lamp burns continually near the tabernacle to show Christ's presence.",
    imageUrl: "/images/tabernacle.jpg",
    ageGroups: ["young-adults"] as AgeGroup[],
  },
];

async function seed() {
  console.log("Seeding database...");

  const existingMassParts = await db.select().from(massParts);
  if (existingMassParts.length === 0) {
    console.log("Inserting Mass parts...");
    await db.insert(massParts).values(massPartsData);
  } else {
    console.log("Mass parts already seeded");
  }

  const existingObjects = await db.select().from(liturgicalObjects);
  if (existingObjects.length === 0) {
    console.log("Inserting liturgical objects...");
    await db.insert(liturgicalObjects).values(liturgicalObjectsData);
  } else {
    console.log("Liturgical objects already seeded");
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});
