// Contextual Non-Repeating Table Storylets (`ink` Bucket Architecture)
// Replaces dumb Math.random() repeats with state-aware, non-repeating (`stopping` / visit-counted) lines.
// Strict CLAUDE.md compliance: zero intra-Chinese spaces, authentic table vernacular.

EXTERNAL get_bankroll()
EXTERNAL get_axis(name)
EXTERNAL has_flag(name)
EXTERNAL get_pot_bb()
EXTERNAL is_timer_48()

=== table_bark_chen_uncle ===
# speaker: 烧腊陈叔
{
    - get_pot_bb() >= 40:
        { stopping:
            - 后生仔火气咁猛，阿叔陪你睇张河牌！
            - 六百八十八好意头，呢铺阿叔唔走㗎！
            - 明炉烧鹅都出炉咯，睇下边个请食宵夜！
        }
    - else:
        { stopping:
            - 平跟睇下啰，街坊局最紧要开心。
            - 饮啖铁观音先，唔好催。
            - 呢张牌面湿湿碎啦。
        }
}
-> DONE

=== table_bark_old_ray ===
# speaker: 老 Ray
{
    - has_flag("dad0dteKnown") && get_pot_bb() >= 50:
        { stopping:
            - 手挺稳，心里装着事还能算清赔率，不容易。
            - 记住，牌桌上只打自己面前的码，别背着场外的债推全下。
        }
    - is_timer_48():
        { stopping:
            - 连呼吸都卡在同一个点上，你小子给自己上发条了？
            - 左手大拇指没乱动了，有点意思。
        }
    - else:
        { stopping:
            - 码推过线了，小伙子慢慢盘算。
            - 盲注还浅，不急着拼刺刀。
            - 好尺寸，老头子不陪你走远了。
        }
}
-> DONE

=== table_bark_sora ===
# speaker: Sora
{
    - is_timer_48():
        { stopping:
            - 每次弃牌都卡在同一个节拍器点上，你在心里默数呢？
            - 待会儿去账房排队，你得跟我说说刚才弃了什么。
        }
    - get_pot_bb() >= 60:
        { stopping:
            - 转牌下这么重，我盘算下自己手里的阻断牌。
            - 这尺寸打得真难受，算你狠，给你了。
        }
    - else:
        { stopping:
            - 你面前的筹码摞得比我规整多了。
            - 这锅先不抢了，下把再碰。
        }
}
-> DONE

=== table_bark_old_zang ===
# speaker: 老臧
{
    - get_pot_bb() >= 80:
        { stopping:
            - 十万美金跟面碗里那颗卤蛋一个分量，手才不会抖。
            - 眼神收住了，有点木头鸡的意思喽。
        }
    - else:
        { stopping:
            - 茶凉了喊服务员续水，长局比的是屁股沉不沉。
            - 好弃牌，留得青山在。
        }
}
-> DONE
