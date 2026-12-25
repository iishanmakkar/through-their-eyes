import type { Species, Category } from "@/types/species";

import dog from "@/data/species/dog.json";
import cat from "@/data/species/cat.json";
import honeyBee from "@/data/species/honey-bee.json";
import horse from "@/data/species/horse.json";
import human from "@/data/species/human.json";
import chicken from "@/data/species/chicken.json";
import goldfish from "@/data/species/goldfish.json";
import monarchButterfly from "@/data/species/monarch-butterfly.json";
import barnOwl from "@/data/species/barn-owl.json";
import baldEagle from "@/data/species/bald-eagle.json";
import houseMouse from "@/data/species/house-mouse.json";
import rabbit from "@/data/species/rabbit.json";
import whiteTailedDeer from "@/data/species/white-tailed-deer.json";
import rattlesnake from "@/data/species/rattlesnake.json";
import bullfrog from "@/data/species/bullfrog.json";
import veiledChameleon from "@/data/species/veiled-chameleon.json";
import redEaredSlider from "@/data/species/red-eared-slider.json";
import commonCuttlefish from "@/data/species/common-cuttlefish.json";
import rockPigeon from "@/data/species/rock-pigeon.json";
import mantisShrimp from "@/data/species/mantis-shrimp.json";
import chimpanzee from "@/data/species/chimpanzee.json";
import rhesusMacaque from "@/data/species/rhesus-macaque.json";
import rat from "@/data/species/rat.json";
import guineaPig from "@/data/species/guinea-pig.json";
import pig from "@/data/species/pig.json";
import cow from "@/data/species/cow.json";
import sheep from "@/data/species/sheep.json";
import bat from "@/data/species/bat.json";
import elephant from "@/data/species/elephant.json";
import squirrel from "@/data/species/squirrel.json";
import parrot from "@/data/species/parrot.json";
import crow from "@/data/species/crow.json";
import hummingbird from "@/data/species/hummingbird.json";
import duck from "@/data/species/duck.json";
import penguin from "@/data/species/penguin.json";
import flamingo from "@/data/species/flamingo.json";
import ostrich from "@/data/species/ostrich.json";
import greatHornedOwl from "@/data/species/great-horned-owl.json";
import gecko from "@/data/species/gecko.json";
import iguana from "@/data/species/iguana.json";
import crocodile from "@/data/species/crocodile.json";
import komodoDragon from "@/data/species/komodo-dragon.json";
import seaTurtle from "@/data/species/sea-turtle.json";
import salamander from "@/data/species/salamander.json";
import toad from "@/data/species/toad.json";
import treeFrog from "@/data/species/tree-frog.json";
import axolotl from "@/data/species/axolotl.json";
import shark from "@/data/species/shark.json";
import salmon from "@/data/species/salmon.json";
import clownfish from "@/data/species/clownfish.json";
import bettaFish from "@/data/species/betta-fish.json";
import seahorse from "@/data/species/seahorse.json";
import zebrafish from "@/data/species/zebrafish.json";
import dragonfly from "@/data/species/dragonfly.json";
import housefly from "@/data/species/housefly.json";
import mosquito from "@/data/species/mosquito.json";
import ant from "@/data/species/ant.json";
import ladybug from "@/data/species/ladybug.json";
import firefly from "@/data/species/firefly.json";
import cricket from "@/data/species/cricket.json";
import grasshopper from "@/data/species/grasshopper.json";
import tuna from "@/data/species/tuna.json";
import cod from "@/data/species/cod.json";
import trex from "@/data/species/trex.json";
import triceratops from "@/data/species/triceratops.json";
import stegosaurus from "@/data/species/stegosaurus.json";
import velociraptor from "@/data/species/velociraptor.json";
import brachiosaurus from "@/data/species/brachiosaurus.json";

const allSpecies: Species[] = [
  dog as unknown as Species,
  cat as unknown as Species,
  honeyBee as unknown as Species,
  horse as unknown as Species,
  human as unknown as Species,
  chicken as unknown as Species,
  goldfish as unknown as Species,
  monarchButterfly as unknown as Species,
  barnOwl as unknown as Species,
  baldEagle as unknown as Species,
  houseMouse as unknown as Species,
  rabbit as unknown as Species,
  whiteTailedDeer as unknown as Species,
  rattlesnake as unknown as Species,
  bullfrog as unknown as Species,
  veiledChameleon as unknown as Species,
  redEaredSlider as unknown as Species,
  commonCuttlefish as unknown as Species,
  rockPigeon as unknown as Species,
  mantisShrimp as unknown as Species,
  chimpanzee as unknown as Species,
  rhesusMacaque as unknown as Species,
  rat as unknown as Species,
  guineaPig as unknown as Species,
  pig as unknown as Species,
  cow as unknown as Species,
  sheep as unknown as Species,
  bat as unknown as Species,
  elephant as unknown as Species,
  squirrel as unknown as Species,
  parrot as unknown as Species,
  crow as unknown as Species,
  hummingbird as unknown as Species,
  duck as unknown as Species,
  penguin as unknown as Species,
  flamingo as unknown as Species,
  ostrich as unknown as Species,
  greatHornedOwl as unknown as Species,
  gecko as unknown as Species,
  iguana as unknown as Species,
  crocodile as unknown as Species,
  komodoDragon as unknown as Species,
  seaTurtle as unknown as Species,
  salamander as unknown as Species,
  toad as unknown as Species,
  treeFrog as unknown as Species,
  axolotl as unknown as Species,
  shark as unknown as Species,
  salmon as unknown as Species,
  clownfish as unknown as Species,
  bettaFish as unknown as Species,
  seahorse as unknown as Species,
  zebrafish as unknown as Species,
  dragonfly as unknown as Species,
  housefly as unknown as Species,
  mosquito as unknown as Species,
  ant as unknown as Species,
  ladybug as unknown as Species,
  firefly as unknown as Species,
  cricket as unknown as Species,
  grasshopper as unknown as Species,
  tuna as unknown as Species,
  cod as unknown as Species,
  trex as unknown as Species,
  triceratops as unknown as Species,
  stegosaurus as unknown as Species,
  velociraptor as unknown as Species,
  brachiosaurus as unknown as Species,
];

export const speciesRegistry: Species[] = allSpecies;

export async function loadSpecies(): Promise<Species[]> {
  return speciesRegistry;
}

export function getSpecies(id: string): Species | undefined {
  return speciesRegistry.find((s) => s.id === id);
}

export function allCategories(): Category[] {
  return ["mammal", "bird", "reptile", "amphibian", "fish", "insect"];
}

export function categoryEmoji(category: Category): string {
  return {
    mammal: "🦁",
    bird: "🐦",
    reptile: "🦖",
    amphibian: "🐸",
    fish: "🐠",
    insect: "🦋",
  }[category];
}
