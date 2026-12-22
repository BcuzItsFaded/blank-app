"""Narration for the two House of M Shorts.  Each section: banner title + [(speaker, text, pause before)].  W = Scarlet Witch."""
SHORTS = {
 "short1": [
  ("HOUSE OF M", [("N", "Three words took the powers of almost every mutant on Earth.", .12), ("N", "And one grieving mother said them.", .22)]),
  ("HER TWO SONS", [("N", "Scarlet Witch used her magic to create two sons, Billy and Tommy.", .3), ("N", "Then she lost them.", .3),
                    ("N", "And when those buried memories came back, her grief tore the Avengers apart.", .3)]),
  ("A NEW REALITY", [("N", "Then, in House of M, she rewrote reality itself.", .3), ("N", "Mutants ruled the world.", .2), ("N", "Her father, Magneto, wore the crown.", .15),
                     ("N", "And Wanda had her boys back.", .2), ("N", "But the heroes remembered the truth, and the dream fell apart.", .25)]),
  ("THE BREAKING POINT", [("N", "In a rage, Magneto killed her brother, and Wanda brought him back.", .3), ("N", "But something inside her broke.", .3), ("W", "No more mutants.", .75)]),
  ("M-DAY", [("N", "The old world returned.", .4), ("N", "But across the planet, millions of mutants lost their powers.", .2), ("N", "Marvel calls it M-Day.", .25),
             ("N", "And Wanda disappeared.", .35), ("N", "All she ever wanted was her children back.", .35)]),
 ],
 "short2": [
  ("WHO STOLE REALITY?", [("N", "Everyone thought Magneto stole reality.", .12), ("N", "They were wrong.", .25)]),
  ("A STOLEN WORLD", [("N", "In Marvel's House of M, the whole world changes in an instant.", .3), ("N", "Mutants rule, and Magneto is royalty.", .2),
                  ("N", "The heroes get everything they ever wanted.", .2), ("N", "Spider-Man even has Gwen Stacy and Uncle Ben back.", .2)]),
  ("WOLVERINE REMEMBERS", [("N", "But Wolverine wanted his lost memories.", .3), ("N", "So he remembers the real world.", .2),
                           ("N", "With help from a girl named Layla Miller, he wakes up the other heroes.", .2), ("N", "They attack Magneto, sure he planned it all.", .2)]),
  ("THE REAL MASTERMIND", [("N", "But Magneto never gave the order.", .35), ("N", "It was his own son.", .3), ("N", "Quicksilver.", .5),
                           ("N", "He thought the Avengers and X-Men were about to kill his sister, Wanda.", .35), ("N", "So he talked her into making a world where everyone was happy.", .2)]),
  ("THE PRICE", [("N", "When Magneto found out, he killed him.", .35), ("N", "Wanda brought her brother back.", .35), ("N", "But she'd had enough.", .2), ("W", "No more mutants.", .75)]),
  ("THE TWIST", [("N", "Pietro only wanted to save his sister.", .4), ("N", "Instead, he nearly doomed his own kind.", .3)]),
 ],
}
TAIL, HOLD = 1.3, 1.3   # end of the Short; after "No more mutants"
SAY = {"M-Day": "M Day"}
