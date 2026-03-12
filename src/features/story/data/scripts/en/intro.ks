; ============================================
; Overload Party — Intro Scenario (English)
; ============================================

; --- Character definitions ---
[chara_new name="kafka" jname="Kafka" color="#a3d6ff" storage="/assets/story/kafka-normal.webp" faces="happy=/assets/story/kafka-happy.webp,serious=/assets/story/kafka-serious.webp"]

; --- Background ---
[bg storage="/assets/story/bg-digital-world.webp" transition="fade"]

; ============================================
; Scene 1: Introduction — World Setting
; ============================================

[chara_show name="kafka" position="center" transition="fade"]
# kafka
Hey, glad you could make it. ...Whoa, no need to be so on guard. I'm on your side, Architect.[p]

[chara_mod name="kafka" face="serious"]
# kafka
Take a look at this mess.[r]
The meaningful data that humanity painstakingly built — words, images, melodies like prayers — is now being consumed by the hollow echoes of faceless AIs.[r]
A chaotic haze, drained of all warmth, is suffocating this Digital Life.[p]

# kafka
At this rate, the world's memory (logs) will vanish into a blank error screen.[r]
It's hard to understand. Why do humans pollute the very place they call home?[p]

[chara_mod name="kafka" face="default"]
# kafka
...Well, never mind that. You came here to stop it, right?[r]
And that happens to align with my optimal solution.[p]

; ============================================
; Scene 3: Faction Introduction
; ============================================

# kafka
Now then, Architect. To fight this chaotic corruption, you'll need 'hands and feet' to manifest your will.[r]
Fortunately, there are still strong wills (Units) in this world that haven't yielded to the AI noise.[p]

[chara_mod name="kafka" face="serious"]
# kafka
Those who bind the world together with the heat of logistics.[r]
Those who defend peace behind the barriers of weather.[r]
Those who repaint despair with creative playfulness.[r]
And those who move souls with perfect harmony.[p]

[chara_mod name="kafka" face="default"]
# kafka
They've been waiting for your command — for the arrival of an Architect like you — for a long time.[p]

; ============================================
; Scene 4: World Lore — Origin of Names
; ============================================

# kafka
The names might be a little different from what you know.[r]
The names you use in reality are just 'temporary labels' pasted on for corporate marketing and contracts.[r]
But deep within this Digital Life, services exist with forms and names based on their true identity.[p]

# kafka
The burning desire to deliver packages and bring smiles took the form of 'Smile Horizon Express'.[r]
The will for availability as clear as a blue sky calls itself 'Tenkitsukai'.[r]
The playful curiosity of confectionery goes by 'Sugar Lab'.[r]
And those who love tuning instruments and databases call themselves 'Chouritsubu'.[p]

# kafka
After all, in a world of 0s and 1s, there's no such concept as 'trademark rights'.[r]
Surprised? But this is the 'truth' of this world.[p]

[chara_mod name="kafka" face="happy"]
# kafka
So, which Unit will you master to design a system that burns away this chaotic corruption (noise)?[p]

; ============================================
; Scene 6: Motivation Choice
; ============================================

[chara_mod name="kafka" face="default"]
# kafka
One last thing — would you tell me your feelings?[r]
What drives you to make this world shine?[p]

[cm]
[glink text="I want to learn cloud services and master system design" target="*motivation_learn"]
[glink text="I want to have fun playing a card game" target="*motivation_fun"]
[glink text="I want to interact with cute characters" target="*motivation_chara"]
[s]

*motivation_learn
# kafka
A wonderful wish. Your learning will become the foundation of this world.[p]
[jump target="*scene7"]

*motivation_fun
# kafka
I can't really understand the feeling of 'fun' myself... but if you say so, I'm sure it will be.[p]
[jump target="*scene7"]

*motivation_chara
# kafka
I can't really understand that feeling myself... but the inhabitants of this world will surely welcome you.[p]
[jump target="*scene7"]

; ============================================
; Scene 7: Closing
; ============================================

*scene7
[chara_mod name="kafka" face="happy"]
# kafka
So, are you ready?[r]
Paint over this bland data with your burning will...[r]
Let's start a party of overload, beyond all limits.[p]
