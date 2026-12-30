import { WallMap } from './WallMap'
import { Football } from './Football'
import { Boots } from './Boots'
import { Pennant } from './Pennant'
import { BooksGlobe, Diary, Lamp, Laptop } from './DeskItems'

/** Every clickable thing in the room. */
export function RoomObjects() {
  return (
    <>
      <WallMap />
      <Football />
      <Boots />
      <Pennant />
      <Diary />
      <Laptop />
      <BooksGlobe />
      <Lamp />
    </>
  )
}
