"""Snip Decisions, episode 1: "Gerald". Edit lines and actions here, then run ./make.sh."""
from build import shot, at, cam, wait, sfx, say

WIDE = [960, 540, 1.0]
def close(x, y=470, z=1.9): return [x, y, z]

# ---- title
shot("title", WIDE)
sfx("theme"); wait(3.4)

# ---- the shop
shot("shop", WIDE, lou=dict(x=640, turn=.6, expr="happy", armR="broom"), bea=dict(x=1280, turn=-.1, expr="flat", armL="hip"))
wait(.6)
at("lou", armL="up", armR="up", expr="excited"); at("lou", 0, .15, hop=1)
say("lou", "Bea! Today is the day this shop becomes legendary!", .35)
at("lou", armL="down", armR="down", expr="happy")
at("bea", 0, .35, turn=-.85)
wait(.7)
say("bea", "You said that when we bought the new mop.", .2)
at("lou", expr="flat"); wait(1.0)
cam(*close(640), dur=.0)
at("lou", expr="happy", armR="chest")
say("lou", "It is a very good mop.", .6)

# ---- the customer
shot("shop", WIDE, lou=dict(x=560, turn=.3, expr="happy"), bea=dict(x=880, turn=.4, expr="flat"),
     pudding=dict(x=1980, turn=-.9, expr="happy", walk=1))
sfx("bell"); at("lou", turn=.9); at("bea", turn=.9)
at("pudding", 0, 2.0, x=1340); [sfx("step", .25 * i) for i in range(8)]
wait(2.0); at("pudding", walk=0); at("pudding", turn=-.5)
at("pudding", armR="wave")
say("pudding", "Good morning! I would like a haircut.", .2)
at("pudding", armR="down"); at("lou", expr="excited", armR="present")
say("lou", "Sir, you have come to the right", .05)
sfx("pop"); cam(1340, 500, 2.8, dur=.0); at("pudding", turn=0, expr="smile")
wait(1.5); sfx("cricket"); wait(1.4)
cam(*close(560), dur=.0); at("lou", armR="down", expr="worried", turn=.8)
wait(.6)
say("lou", "place.", .7, cap="...place.", rate="-25%")
cam(*close(880), dur=.0); at("bea", expr="flat", turn=.9)
wait(.3); say("bea", "Which one?", .6)
cam(1340, 570, 1.8, dur=.0); at("pudding", turn=-.3, expr="happy", armR="head")
say("pudding", "This is Gerald. We have been together for forty one years.", .35)
at("pudding", armR="down", armL="pinch")
say("pudding", "Just a little off the top.", .3)
cam(*WIDE, dur=.0); at("lou", expr="shock", turn=-.2); at("bea", turn=-.6, expr="smirk"); sfx("sting")
wait(1.3)

# ---- in the chair
shot("shop", close(640, 470, 1.75), lou=dict(x=640, turn=.6, expr="worried", armR="scissors", sweat=1),
     bea=dict(x=1330, turn=-.7, expr="flat", armL="hip", armR="hip"), pudding=dict(x=960, sit=1, turn=0, expr="smile"))
wait(.5); at("lou", turn=0)
say("lou", "Okay. No pressure.", .5)
cam(*close(1330), dur=.0)
say("bea", "So much pressure. If you slip, he is bald.", .35)
cam(*close(640, 470, 2.1), dur=.0); at("lou", turn=.9, expr="angry")
say("lou", "Thank you, Bea.", .45)
cam(960, 520, 2.0, dur=.0); at("pudding", turn=-.8, expr="worried")
say("pudding", "Gerald can hear you.", .9)

# ---- the sneeze
shot("shop", [930, 520, 1.35], lou=dict(x=720, turn=.8, expr="focus", armR="reach", sweat=1),
     bea=dict(x=1330, turn=-.8, expr="flat"), pudding=dict(x=960, sit=1, turn=0, expr="smile"))
cam(930, 500, 1.7, dur=3.2)
wait(1.2)
at("lou", 0, .4, expr="presneeze", armL="up")
say("lou", "Ahh.", .25, cap="Ahh...", mouth="A", rate="-35%")
at("bea", expr="shock", armR="point")
say("bea", "Don't you dare.", .2, rate="+12%")
at("lou", 0, .5, tilt=-.22)
say("lou", "Ahhhh.", .35, cap="AHHHH...", mouth="A", rate="-40%", pitch="+30Hz")
at("lou", 0, .08, tilt=.35, expr="sneeze", armR="scissors")
sfx("choo"); sfx("snip", .06)
at("lou", shake=1); at("lou", .5, 0, shake=0); at("pudding", 0, 0, hair="gone"); at("hair", 0, 0, on=1)
say("lou", "Choo!", .15, cap="CHOO!", mouth="scream", pitch="+25Hz", rate="+10%")
shot("shop", [960, 500, 1.6], lou=dict(x=720, turn=.8, expr="shock", armR="scissors", tilt=0),
     bea=dict(x=1330, turn=-.8, expr="shock", armL="cheeks", armR="cheeks"),
     pudding=dict(x=960, sit=1, turn=0, expr="smile", hair="gone"), hair=dict(on=1, x=965, y=372))
sfx("whistle", .2); at("hair", 0, 2.6, y=925)
wait(1.1); at("lou", turn=0, expr="worried"); wait(.6); at("bea", turn=0); wait(1.1)
cam(960, 500, 3.0); sfx("pop"); at("pudding", expr="shock"); wait(1.2)
cam(960, 520, 1.5); at("pudding", 0, .12, expr="scream", armL="up", armR="up", shake=1, pop=1)
sfx("boing", 0, .6)
say("pudding", "Gerald! Noooooo!", .35, cap="GERAAALD! NOOOO!", mouth="scream", pitch="+45Hz", rate="-30%")

# ---- the memorial
shot("alley", [940, 600, 1.15], lou=dict(x=540, turn=.5, expr="sad", armL="chest", armR="chest"),
     pudding=dict(x=1040, turn=0, expr="cry", hair="gone"), bea=dict(x=1300, turn=-.4, expr="flat"))
cam(940, 620, 1.28, dur=7.5)
sfx("sad"); wait(1.9)
say("lou", "He was a good hair.", .5)
at("pudding", turn=-.5)
say("pudding", "He was the only hair.", .8)
at("bea", armR="chest", turn=-.8)
say("bea", "He died as he lived.", .55)
cam(*close(1300, 500, 2.0))
say("bea", "Slightly to the left.", 1.2)

# ---- the date
shot("shop", WIDE, lou=dict(x=380, turn=.8, expr="worried"), bea=dict(x=660, turn=.8, expr="flat"),
     pudding=dict(x=1060, turn=.2, expr="sad", hair="gone"), dot=dict(x=1980, turn=-.8, expr="happy", walk=1))
sfx("bell"); at("dot", 0, 1.5, x=1420); [sfx("step", .25 * i) for i in range(6)]
wait(1.5); at("dot", walk=0); at("pudding", turn=.8, expr="shock")
say("dot", "There you are! Oh, wow. You are completely bald.", .2)
cam(1060, 560, 2.2); at("pudding", expr="worried", sweat=1); wait(1.4)
cam(*close(1420, 500, 1.9)); at("dot", expr="excited", armL="cheeks", armR="cheeks"); at("dot", 0, .15, hop=1); sfx("pop")
say("dot", "I love bald!", .6)
cam(1060, 560, 2.2); at("pudding", turn=0, expr="flat", sweat=0); wait(1.1)
at("pudding", expr="smirk")
say("pudding", "Gerald who?", .9)
cam(520, 500, 1.65); at("lou", expr="excited", turn=.8, armR="up")
say("lou", "Legendary.", .35)
at("bea", turn=-.9); say("bea", "You sneezed.", .35)
at("lou", turn=.2, expr="smirk", armR="chest"); say("lou", "Legendarily.", .8)

# ---- tag
shot("shop", [1230, 570, 1.7], pudding=dict(x=1060, turn=.5, expr="happy", hair="gone"),
     dot=dict(x=1420, turn=-.5, expr="happy"))
wait(.9); sfx("boing"); at("pudding", hair="new"); at("dot", expr="shock"); wait(1.0)
say("dot", "What is that?", .8)
cam(1060, 560, 2.3); at("pudding", turn=0, expr="angry"); wait(.5)
say("pudding", "Bea. Scissors.", .6)
shot("shop", [640, 470, 1.9], lou=dict(x=640, turn=0, expr="presneeze", armR="scissors"))
say("lou", "Ahh. Ahhhh.", .1, cap="Ahh... AHHHH...", mouth="A", rate="-35%", pitch="+20Hz")
shot("end", WIDE)
say("bea", "No.", .2, cap="NO.")
sfx("sting", .2); wait(2.8)
