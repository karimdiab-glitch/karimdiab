/** Single entry point for all copy. Components import from here, never hardcode text. */
import about from '@content/about.json'
import objects from '@content/objects.json'
import contact from '@content/contact.json'
import places from '@content/places.json'
import football from '@content/football.json'
import econ from '@content/econ.json'
import dofe from '@content/dofe.json'
import tufts from '@content/tufts.json'
import { photoUrl } from './photos'

export type About = typeof about
export type Place = (typeof places)[number]


export { about, objects, contact, places, football, econ, dofe, tufts, photoUrl }
