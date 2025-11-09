import type { SelectMassPart, SelectLiturgicalObject, AgeGroup } from "@shared/schema";

export interface IStorage {
  getMassParts(ageGroup: AgeGroup): Promise<SelectMassPart[]>;
  getLiturgicalObjects(ageGroup: AgeGroup): Promise<SelectLiturgicalObject[]>;
}

export class MemStorage implements IStorage {
  private massParts: SelectMassPart[];
  private liturgicalObjects: SelectLiturgicalObject[];

  constructor() {
    this.massParts = [
      {
        id: "intro-rites",
        name: "Introductory Rites",
        order: 1,
        description: "We gather as God's family and prepare to worship",
        ageGroups: ["children", "teens", "young-adults"],
        category: "Introduction",
      },
      {
        id: "entrance",
        name: "Entrance Procession",
        order: 2,
        description: "The priest and ministers enter while we sing a hymn",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "greeting",
        name: "Greeting",
        order: 3,
        description: "The priest greets us: 'The Lord be with you'",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "penitential",
        name: "Penitential Act",
        order: 4,
        description: "We ask God's forgiveness for our sins",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "gloria",
        name: "Gloria",
        order: 5,
        description: "We sing glory to God in the highest",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "liturgy-word",
        name: "Liturgy of the Word",
        order: 6,
        description: "We listen to God's Word from the Bible",
        ageGroups: ["children", "teens", "young-adults"],
        category: "Word",
      },
      {
        id: "first-reading",
        name: "First Reading",
        order: 7,
        description: "Usually from the Old Testament, telling God's story",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "responsorial",
        name: "Responsorial Psalm",
        order: 8,
        description: "We sing or recite a psalm from the Bible",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "second-reading",
        name: "Second Reading",
        order: 9,
        description: "From the New Testament letters of the Apostles",
        ageGroups: ["young-adults"],
      },
      {
        id: "gospel",
        name: "Gospel",
        order: 10,
        description: "The most important reading - Jesus' own words and actions",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "homily",
        name: "Homily",
        order: 11,
        description: "The priest explains the readings and how to live them",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "creed",
        name: "Profession of Faith (Creed)",
        order: 12,
        description: "We proclaim what we believe together",
        ageGroups: ["young-adults"],
      },
      {
        id: "prayers-faithful",
        name: "Prayers of the Faithful",
        order: 13,
        description: "We pray for the needs of the Church and world",
        ageGroups: ["young-adults"],
      },
      {
        id: "liturgy-eucharist",
        name: "Liturgy of the Eucharist",
        order: 14,
        description: "We celebrate Jesus' gift of Himself in Holy Communion",
        ageGroups: ["children", "teens", "young-adults"],
        category: "Eucharist",
      },
      {
        id: "offertory",
        name: "Presentation of Gifts",
        order: 15,
        description: "Bread and wine are brought to the altar",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "eucharistic-prayer",
        name: "Eucharistic Prayer",
        order: 16,
        description: "The bread and wine become Jesus' Body and Blood",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "consecration",
        name: "Consecration",
        order: 17,
        description: "The priest says Jesus' words: 'This is my Body... This is my Blood'",
        ageGroups: ["young-adults"],
      },
      {
        id: "our-father",
        name: "The Lord's Prayer",
        order: 18,
        description: "We pray the Our Father together",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "sign-peace",
        name: "Sign of Peace",
        order: 19,
        description: "We offer peace to those around us",
        ageGroups: ["young-adults"],
      },
      {
        id: "communion",
        name: "Holy Communion",
        order: 20,
        description: "We receive Jesus in the Eucharist",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "concluding",
        name: "Concluding Rites",
        order: 21,
        description: "We are sent forth to love and serve the Lord",
        ageGroups: ["children", "teens", "young-adults"],
        category: "Conclusion",
      },
      {
        id: "blessing",
        name: "Final Blessing",
        order: 22,
        description: "The priest blesses us in the name of the Trinity",
        ageGroups: ["young-adults"],
      },
      {
        id: "dismissal",
        name: "Dismissal",
        order: 23,
        description: "We are sent to bring God's love to the world",
        ageGroups: ["young-adults"],
      },
    ];

    this.liturgicalObjects = [
      {
        id: "chalice",
        name: "Chalice",
        description: "A sacred cup used to hold the Precious Blood of Christ during Mass.",
        funFact: "The chalice is consecrated and used only for the celebration of Mass.",
        imageUrl: "/images/chalice.jpg",
        ageGroups: ["children", "teens", "young-adults"],
      },
      {
        id: "ciborium",
        name: "Ciborium",
        description: "A covered vessel that holds the consecrated hosts (the Body of Christ).",
        funFact: "The ciborium is kept in the tabernacle when not in use during Mass.",
        imageUrl: "/images/ciborium.jpg",
        ageGroups: ["children", "teens", "young-adults"],
      },
      {
        id: "paten",
        name: "Paten",
        description: "A small plate used to hold the priest's host during the consecration.",
        funFact: "The paten is usually made of precious metal like gold or silver.",
        imageUrl: "/images/paten.jpg",
        ageGroups: ["children", "teens", "young-adults"],
      },
      {
        id: "thurible",
        name: "Thurible",
        description: "A metal container used for burning incense during liturgical celebrations.",
        funFact: "The smoke from the incense symbolizes our prayers rising to heaven.",
        imageUrl: "/images/thurible.jpg",
        ageGroups: ["children", "teens", "young-adults"],
      },
      {
        id: "chasuble",
        name: "Chasuble",
        description: "The outer vestment worn by the priest during Mass, over the alb and stole.",
        funFact: "The color of the chasuble changes with the liturgical season.",
        imageUrl: "/images/chasuble.jpg",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "altar",
        name: "Altar",
        description: "The table where the Eucharistic sacrifice is offered to God.",
        funFact: "The altar represents Christ himself and is the center of our worship.",
        imageUrl: "/images/altar.jpg",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "lectionary",
        name: "Lectionary",
        description: "The book containing the Scripture readings proclaimed at Mass.",
        funFact: "The Lectionary arranges readings in a three-year cycle for Sundays.",
        imageUrl: "/images/lectionary.jpg",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "monstrance",
        name: "Monstrance",
        description: "A sacred vessel used to display the Blessed Sacrament for adoration.",
        funFact: "The word 'monstrance' comes from the Latin 'monstrare' meaning 'to show'.",
        imageUrl: "/images/monstrance.jpg",
        ageGroups: ["teens", "young-adults"],
      },
      {
        id: "cruets",
        name: "Cruets",
        description: "Small containers that hold the water and wine for Mass.",
        funFact: "Usually there are two cruets - one for water and one for wine.",
        imageUrl: "/images/cruets.jpg",
        ageGroups: ["young-adults"],
      },
      {
        id: "purificator",
        name: "Purificator",
        description: "A white linen cloth used to wipe the chalice and paten during Mass.",
        funFact: "The purificator is folded lengthwise with a cross in the middle.",
        imageUrl: "/images/purificator.jpg",
        ageGroups: ["young-adults"],
      },
      {
        id: "corporal",
        name: "Corporal",
        description: "A square white linen cloth placed on the altar where the chalice and paten rest.",
        funFact: "The name comes from Latin 'corpus' meaning 'body', referring to Christ's Body.",
        imageUrl: "/images/corporal.jpg",
        ageGroups: ["young-adults"],
      },
      {
        id: "tabernacle",
        name: "Tabernacle",
        description: "The sacred place where the Blessed Sacrament is reserved after Mass.",
        funFact: "A sanctuary lamp burns continually near the tabernacle to show Christ's presence.",
        imageUrl: "/images/tabernacle.jpg",
        ageGroups: ["young-adults"],
      },
    ];
  }

  async getMassParts(ageGroup: AgeGroup): Promise<SelectMassPart[]> {
    return this.massParts.filter((part) => part.ageGroups.includes(ageGroup));
  }

  async getLiturgicalObjects(ageGroup: AgeGroup): Promise<SelectLiturgicalObject[]> {
    return this.liturgicalObjects.filter((obj) => obj.ageGroups.includes(ageGroup));
  }
}

export const storage = new MemStorage();
