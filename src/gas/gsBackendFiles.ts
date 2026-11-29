export interface GasFileEntry {
  filename: string;
  gasType: 'Script' | 'HTML' | 'Guide';
  summary: string;
  content: string;
}

const CODE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * পটুয়াখালী জেলা পুলিশ — দুমকি উপজেলা পুলিশ সদস্য তথ্য ও ব্যবস্থাপনা সিস্টেম
 * Database: Dumki Police Member Database
 * File: Code.gs (Core Entry, Constants, Caching Engine, PIMS Schema, Bootstrap)
 * ═══════════════════════════════════════════════════════════════════════
 */

const APP_TITLE = 'Dumki Upzila Police Member Portal (DUPMP)';
const DB_NAME   = 'Dumki Upzila Police Member Portal (DUPMP)';
const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/IzEzkOW7gQD0JtsxDjq25L';
const BRAND_LOGO_DATA_URL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUDBAQEAwUEBAQFBQUGBwwIBwcHBw8LCwkMEQ8SEhEPERETFhwXExQaFRERGCEYGh0dHx8fExciJCIeJBweHx7/2wBDAQUFBQcGBw4ICA4eFBEUHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh4eHh7/wAARCADAAMADASIAAhEBAxEB/8QAHQAAAgMBAQEBAQAAAAAAAAAABwgABQYEAwIJAf/EAEkQAAEDAwIEAwUECAIHBwUAAAECAwQFBhEAIQcSEzEiQVEIFGFxgRUjMpEWQlJicoKhsTRjJDNDRHOSohclRVOD0fBkk6Oy4f/EABoBAAIDAQEAAAAAAAAAAAAAAAMEAAIFAQb/xAA6EQABAwIDBAkCBAYCAwAAAAABAAIDBBESITFBUXGBBRNhkaGxwdHwIjIUM1LhFUJicoLxI6KSwtL/2gAMAwEAAhEDEQA/AG+1NTU1FFNTU1NRRTU15ypEeJGckyn22GGxzLccUEpSPUk6C/E/2gqBbjamaUtp5w7JfeBIWf8ALbHiX8zgacpKCerJ6puQ1OgHEpWprYaa2M5nQDMngEaX3mmGVPPutstI3UtxQSkfMnbWGuXizZ9FbcImqnKR3LGA2Pm4ohP5Z0tF43Ff9wMoq121aLZdJdHMw/XlFUp1PqxBQCs/A8oH72h9IrtkpmFFMt2v8Qqmj/ea48tqMD6phxyVY/jc+mtaLo2ki+9xkP8ATk3vOvgkXVFZN9oEY7c3dwyHeUfrg9qCMqUYVBisPPk4S3GaXMdJ+ScJ/vqomcQuOVXYL8W1LhhRVbh6oOs0trHrlfLt9dAefxYvtoLp0CoNWnFB5VxKJCRTggfvdMBw/wAyidar2ieDlQ4f0GiXDUbteuZ6qvradddaUA2eTnSQpa1KVkc3fHbTgkihIayNjSdMsR7yhfhDICZJHO52Hc2y0dTrd/uqP2tePD6nrPdEy6veFD5hpStVC59RUT1eLPDJtXmEiY5/UMnVhcvCOz43snQeJNHYmmtOMxXpLrkpSkDmd6boSjYAZPzGO+tF7N3DjhtWeAlWvW8ra+1JFNkTHHHEyXULUyy2lXKAlaU574z699cPS0zWYg85G2QAXf4TSk2MYPG5WOZqFVCvuOKvDBwj9pyUz/UtDV1S65xKaINGuOx6mR2FPu5DSz8kuLT/AG1YcUuFfDSt+z7/ANrHDyn1GgpaaD/ush5SkuoDvSWlSVKVhQO4UlWDjzzt9cCvZwte/wDg9CuWszatDqk1yR0FMOo6fIlZQjKFJOd0nsRqHpeTBic82vbMA5qDoimvYRgcLjyVvH4m8aqAwH6vaFzuRE7qfZYbqLOPXnbB2+ur22PagpMh8RaszES8DhSFFUV0H+FeU/1Glt4LWRfNzX+9bdp1KRRZ0QOrlS0SHWW4/TJT4i3vurCQPU/A61fFOq8T+H1dj21xEety8uvHD7TdSjIn5bKikfelKXkElJ7KzqPfDI7BJGxx7BhPgo2lcwYopHN54h/2unDtvidaFaSjkqPubi/wplAISfksEpP562KFJWgLQoKSoZBByCPgdfnozVLNYqKocmBc/DCrg4WIxXNg5/fjPYeQP4VL+WiHa178QrMgGsQ5MW5bbb3dqdAd95jtj/PjHC2T80p+Gk5OjKaX8pxYdzsxycP3RW1VXD+Y0PG9uR7jryPJOTqaFHDTjhbF1RW/epDEV1WB1kL5mCT5HO7Z+CtvjorIUlaAtKgpKhkEHII9RrIqqOaldhlbbduPA6FP01XFUi8ZvbUbRxGoX91NTU0qmFNTU1NRRTU1NTUUU1m78vSjWfTjIqLoU+pJUzGSoBa8eZJ2Skeaj/XVfxX4gU2xqIt95xpc5bZUy0tWEpSO7i/RI/MnYaUK667+kMdV78QZU37AlLJp1Lbc6cuvLScZz/sYqTsVfRIKtxs0HRrXME9R9mwDVx7Nw3nu7MyqrHl5gp/u2nY33O4cz26a8+IV18RzKnRqjEotrwneSRWZnMmDGV+wyjdUh7HYAE/ADfQwmX/Srbfc/wCz6E8qpK2euesIS7UHD5lhs5RGT6Y5l/vDWfr91Sbxr0FNwzU0qjRvuY0aBF5o1NZ9GmAoZA8znmV3JJ0aeKfAu0rW4KUK6F3eE9NLi1y2qWtaqmZBC46UoKgW8JGMqOME5x21qzTj6WSZN2NAyHufnag09M2PE5mbtrjqfncgjZ9Tgy+JFKqd6B2sQXqg19pmU+tS3m1KAUVLzzHAOe/lpxuP18VDgTT7fbsK0rbZo05Tjb3+jqb8aMEJ+7KfxJJPMcnY6RQgEEHsdjp0UXjwq4gezhbLHFC5m4TsYt9Zph//AEtT8fLZISkKXhae5A7K7jStdGMbHEXboQmYHfS4bV4e1BS7e4jezrTuLESAiHUm2I74cwOoWnVBtbK1frBKlZBP7O2MnVnetCqHGf2SbZVbaGZ1YitxHg0XUpUp1lBZeRknAVuo4JGfqNBjj7xppNz2nB4eWFSXaVaUDpjLo5VyA3+BITk8qAfFuSpRwTjG+P4MP8SVO1Viw7ncokeLHEyouO1NEWM23kJ6i+c8vcgZAz20JlK9sIcTYtNxfduKsZWl5AzumKuOlyuH/sPyrXvdbEWpvMOMR4odC1dRyQXG0AjZRSPEcZAAPpr39lWqfYPsoV+siMxKVCdqUlLD26HShtJ5VD0OMH56XS9bU4p1+9maTVnahdtUdgpnRZDEz3xlyKvs624SEpbJGM7b7emvC3+G1VmU1pU+TUabLN0MW9IpwiFTzSnWlOFfKVJyRy45DjPrrpp2GIhzxcm+SgkcHZDTJW3Fnj9d1/2ui23YVLolFTyrciU9CgHeXdKVFRPhBAPKABkDOcaauz6wnh9ZfBq1VENmsFEWQCMbqircP/5Vo/PSPvWLdSbcl3K1Qp7tCjOuNrndMBOEL5FK5c55QrYqAKQdiddNwSOI1vS6I/cLty096KRLpBqJdHTwRhbQc2HZPb0GdFmpY5WhkZAAv32VWSuaSXJ67Zplt8POICrfozaX65edTl1easpwWIqApXl2SFKShI81LUfLQJvanJ4j+3MxR1DrQKS6wJAO46cZsOrB+BcVy/XWIot7cZLU4gUi/qnSTW6xclLDNOVMj9Yyoo5VYbQyQUnABxgHcnG5OrHgDxet60+LF13bfkCoN1GtuKHUjMc4iczpW4hSFEL7hA2yQE7jSzKaSPE8HEbWy3/siGRrrA5Zpo7oEm6uKbtkV/h1GqtoCk9dyrzGMpTIJP3bajsdiB4cKBye2kd4itO8NONFfhWTWJsFNLnKaiyGHyHEpwCW1KH4gkkpIOc431fVb2i+Krs+sfZ91yY0GdKdcZaLDSlR21KJShtZSVJATgd9tCd15cmUp+W864t1wrddUedaiTlSjk7ncnc7nTNHSPivj0tohzStd9uqJdLu+3LkmB64EJtG4j+G4aRHxHfV/wDWRE+Eg+a2gD5lCtGDh/xWujh7UodEuxph2DLAXCkMP9SBPb/8yM8Nkn93tnYhJ1QUrgRakv2f5N5JviL0TJTOTVlUx0BqM2lTbjBazzFXUOdtspGMjfQftK8zQW5dvTo4uK0JTpMimyst8x7B9k5JjvY3Ckk+iuYaYhna5rmNGJm1p05bj8yS09KHEPJwv2OGvPeOwr9H7XuCl3HTE1ClSA63nC0EYW0r9lQ8j/fy1aaSOybtqHDqTAuGiVl2s2bOc6EWovDC46+5hzkD8KwOyuxHiScbBv7Humm3ZRUVGnq5VDCX2CcqZXjsfUHuD2I1kV/Rwib10BvGe9p3H0O1MUlY5zupnFn+DhvHqNnBXupqamslaKmqO+LlhWrbr9WmEKKfCwznBecPZI/uT5AE6vPqB89KNx5umXxF4gsWfR56YsAJc6swn7uJCbBVIlK+YSceoAHnrT6Lom1EhfL+WzN3oOJ8rnYkK+pdE0Rxfe7Idm88B7BYq6Libu2ZUr8vNa5VswpXSYiJWUGuTQMpjoPdLDYwVqHZOw8ShgQXdcNVumvP1msPJckOgJSlCeRtltIwhptA2Q2kbBI7D45OrTiRc0e4asxGpDC4du0pr3OjQ1HdpgHPOr1dcOVrPmVY7Aay/Ya9Hd0jusfluG4bAElHG2FnVs5naTtJX8SPUA/A+er+p3ndVSbqTNQrs2U1Uw0JbTrnM2sNkFvCeyeTACeUDA2GxOqqlQpNTqcWmwkpXJlvIYZSpYQCtSgkAqUQAMkbk41uLb4Xylpr828qom1aZQJSIVRecjGS61IWoBCSyghXIc56meXA2ydUkdG3NyKwOOiwlPhy6hOYgQIz0uZIWG2WGUFbjiicBKUjck+g0T6Xw2qluxpr1x26x9tUmPHuL3F+WHPe6Yh0ofaLSARzDHMrmUCEgjHfG/hUG2LcsKq2xd8m26W9B52FVCGtszGXwgOxqg2eUyH+v1EJCEYQhtCs75xkl3zIuCu0KLwwsuaq4oNKYpglLUZK1sIYU0ttLAHTS0rnWpRXkkkHw4xpR075cmDLf+6M1jWa6raWpw1s9m/LmROt2FU7e98iS48hx5fOzS5qCptxtIW2ltDeSVvrUrHIEpQSc6GPC+t0zh1xMuWDVZESdS3IFQpS3SyJcd/zZUUJyHEKWhB9MHW7tj2fK3WFxE35dD/UiMIjNUumj36QwyknDRcJ6TSRk7ZVjOjDbnA6w7chGa7a9FjssDLk24JRmKSPUpJSyn8tUNmAh7rg8uYv6BU65pP0DMbs/wBu8pYqHxOfrbtwU++mJ1Vg16mR6etNHS0w7DRHdDjSWEBPTCAcgowM5z31sRxDuKfcKarH4c3E/HbuWm1hhCGnVq6UOMY6W1L6ficWMKK+2c7aLdw8ZeG9oMriUerS6q8jYNUGEzDjg/8AF5QCP4ebWGpntAXbdVxfZNq0mDFyhbi3apVpLwbbQkqUpWFIGcAkAJJONtWdELF5ZYcx4Gx2blxsznHCPT0usNMuFxuh0h6s8OrsFaozRixXD1WIamDMMnLqOnzKVupBBPIrIJGQNVPHfiFS7zWzEpPvjTCp8qovomwWI623n8ApHSJK8JSAVqwVYBwNFBXtFXBbtxyKHd1DQt2OoJU7Sa0+2lQIB5k86loVsR6YOxwdEW3uIHDLiIhMSTWYrctzAEK5qbHcCj6JcIwr6LB+Go1mG0mHLfmfK9vBQyu+0jy9bKgtniZw/lXDQp0Wrx1v0ac/TqUH/uhHpqIrCnJHKvBBWI620Dvl47Z0Mrl4bUSqWYzWhInP3dXo8WptPlbvRky5z4KIiE9LpqHIpXiDpWFIVlONGS8PZ5smppWtVrfZzqtxIoMtTWPj0HuZB/lI0LKrwe4j2rLhyeH93O1pNMeMqJTHyY8lhzBBWiM6S0tWCd0HPoM6DHG0fVG752kaDir9e130uGfd568lgrp4KXHT25Mu3p1Ouqnx5EuO4/AXyLSuNjqjpuYK8A5+7KxgHfWBqVDqlOpNLqs2KWYdWbcdguFacuoQvkUoJzkDmGASBnyzoh0e/p1E6duXDSn6PJp1IdokV0MrS7T/AHl/mmS1tr8Sn1tlScjHlon3DBtPiHBeoEa4rURTkiM5QX2Gk9eg0eI0S+uSohKgpZUE9Javxkq2GTownkjI6zMb/nzVd6trvtS+x73uxhhqMzW5aIjVPVTUxQr7j3ZQIU0W/wAJBySSRknfOQDrOpHlojcQOFNZolSWKBFqdagIpjFSeX7snrRG3VrQgOpaUtOSUFQKFKBSQrtnQ7GMbabiMbhdiE4OH3LSWDdj9rT5CHYrdTo1QbEerUt44amM57furSfEhY3SrftkE08OLpkcNbnpcilVF6q2nWEk0WW6eUvNg/eQ3/JLzZOPgcEbKGlx1uOGFbgONS7HuaT0berTiSmSr/wyaBhmWn0AJ5Vgd0E/sjV79US61wcnDePf5uQZYhOzATYjMHcV+j1CqsKtUiPVKc71Y0hHMg+Y9QR5EHYj1Gu3SyezHfFTolxzrBusGPOYle6SUKVs3JGyXAfNLgAGexPKfPTN6810lRfhZbNN2Ozad49xoU/QVRqIzjFntycO32OoQ/493U3bFgSiH+lImhTCFA4KEYy4v6J2+ahpLLhqbtG4arlry3Wr6WXVD9aPSGV4bbHoHXUkn1SyPXRj9qyoS7v4j0ywaY7hyXKZpaSDsjmUFvL+QBAPwSdLtxZr0a4b9qMynDlpUcpg0tsdkRGEhpkD5pSFH4qOt+CDqKaKDafrdz+0d2fes5j+unknOz6G8B9x5nyCy+u2hU16r1eNTGH4jDslfIhyU+llpJwT4lq2SNu51w6O3BKx7XqUe3f03t+bQ3J0h4QKpOSswKw262pKWt8Bt5BIW2dkrxg52OiTyiJt0aNmM2WJsBVtoTVLDv8ApqKQZ7iFR6y5HKZNKkpT4OoDuWFBXiT8Qr4gi1m/m7JctRdYqdCu+vsodgXB9nviVHn0nKei0+4RyOPpwpSVblIA5u5zjeN1VgGHCtyZOcuO4aUr3ddakQXYMxppHMkxZLa8h1aSAUucxwNsnOtb7PHB5uc1Du67ICZTUgdSj0h0YTJAP+If9GAeyf1z+73VLBIA923Zv9ht8UV0nVA9i8LZ4YVfibdEm97rqFUi0KoSCqAp9tBqVRZT4W0ttpHIhIQEjnwEDHhB0zFj2NS6HRxTKfTWKNTFY54URZK3z6yH/wAbqvhkDV5SqeI61SH1mRMdADjykgEgdkpA2SgeSRtq7ioxuNx56XmnwizdnzL314aIDWulN3abvf204oTcauMdG4YNC36LAjyq10UuFpXgjREKGUqcxupRG4QMbYJIyMqBxE4o3LeU0v1uqyKhg5bQs8jDX8DQ8I+eM/E6OHtl8JLpqFxKvi2adJq0CQyj39mMkreYcbQEc/IN1IKUg5GcHOdt9BGhcOZk6cqnPS6bTZTTC3301B/kW0lCeZXMnHgOCMJUQTntpmkcwMxRkYrXJOt9w3fM1d7DeztNgGnNYpUiRMeQhbpUVqCU52SCTgacB+1V0E0ywbZqdOtyDDhtzp1SksIecnPFaklKkKICxlJUCrwpO3kBpUFRKGBzKqE1xOM5Qy23n5ZWT/TR0tnj/T0QoX6QQJT0+AhLSJbCUKXLa2GHApICVAjm2OCcHY5BWrIZ5LEZpiB8bBZaqu20Llsy6LRr8yBWJFJgfalIrbEYMlpZLilMhAJKU5TggHlPOojsCFOiz5DACkL8JGeVW40fL646wqpQKnSaPAfiqrCVJmzXClLyGscoaQOUjPLnfOAFqxuToNxY1FW6hpM6Q0FEJBdbQpIycb4UDj6avQwzR3JNlWd7H5WuiPwh483VZy2oaZZm00EA06asrZI/y1fiaPy29QdOPYl0W1xOtIVeFH5m0L6UmLISOrGdwDy5HwIIUO49DkBCri4d1iNWnKNS47dYqbbobDNKUZPUBAPMkJHiTgjxJyB5kadL2V+HdYsHhwtm40paq1RfTIfYCgosJSnlQhRGxVjJONhkDy12ucwDESMeRBG3j29qFEwuFrfTuOz9l1cR+G1Guune7VynGtR208rLpWET4o/yX+6h+4vIOlXvbh7ePCOqi7rUqjs2ktFTX2i0yAuNzjBZlMqBCcjY5BQr+mnwebzuQQPLVFXaS1IDshoMtyFtlpfVSFNPoOxbdSdlpPbB+mgQVN8nftz9xzuuOY6LNuY3beXt5JBpvE65n6DDo1IdepEhUt2XUZUB4tPVKS4SkKXycoSlKDyJbT4Rknz2Lll8MbLo9DNr3M5blQrTrgVdLz1WTGkW6x0ypsxydnFpJy5jO+EEY31mfaB4OIoSJV2WlFWmjtq/7yp2StVNUTspJ7rjk9lfq9jt2H/Bmfb1P4k06ddKYqoTYeKHJjRdYakFtQZcdSN1IS5ylQ+GfLTckd2EsytsGt/mnLYiRSB1ic7rJSksolPNx3uuylxSW3OXHOkE4VjyyMHHx15+RHfTF3vZdY4mUKjy4tfoVcrVPaktTq8gIiRqnJWoKj0+MopQH3EAK8WABzAE+Wl5lRZEVwtyWHGlgkYWkjOCQceu4I29NHgmEg7VSSMtKLEStuVW0qRfaXFmqW+tmi3ApJ8b0RX+DlH4p5S0T6ob9dO9wruUXVZcOpLcSuUgdGVg/wC0T+t/MCFfXX598EqhEavT7AqrgRR7ljros4q7ID2A07823Q2vPwOmM9ja4ZkCpz7Oq5KJbKnIbzajumRHJH9Ucw/l0Opg6+kki2s+pvD+YevJAx9RUsmGj/pdx/lPflzQwl1l929b1vZ5Z6tEoT6mFZ/DMnL6CCPiEurP8mgXgAco7AYGifX5AZ4S3BMScLrt3Ij59WYcdSsfLneT+WsXY1s1C7rph2/TFMNvySoqefVytMNpSVLcWryQlIJJ+GnZ5Gunlk2XsOAyVaSMspo2bbC/E5lW/CS2EXFdDb1RgVOVb9NUiTWVQI/Xdaj82M8gIUUk7KKckJycbaKvFq8XKFTXVx41OZXWYiYzLdNKZlArEBALbbqWlqKoz7ACE4G/MPnr5tiiWjadqm4YlaRXodKmpU5c9purjVWmrcwAh5h48rrCyOUHbue+ToS3pVJPELihOn0umIafrVR5IUNppCD41BLaSEAAqO3MrzJJOs4Dr5cR+0fPn+invy22GpWv9nbh6i8a8/cdwMOy6FTHkh1pSiVVGWrdEfJ3IP4ln9n+LTm0eEpgLfklCpb2OstCcJAAwlCR5ISNgNZvhpacK2KHBocEByHR0FhLwTtJlH/EP/HKvCn0Ska27KR6barPL4/Lep7eCSH/ACOvsGnv7dnFezCFDsAoasorfmk4PodcsdCe4Vgj11YsJONwD8RrLlcnomr3S3zNrRunmSQcfEYyNKXM9nnizSrlfrjNStC+At1TnTrqFqKyVZKilYISo+oV9dNy0NvX++vQeelmTviJwpvAHDNJpe/D2/qiyftH2dLcEgDAlUCqe7n58iXMH6g6E1V4ScSkukscL7mjIHcEdYD6gDTy8auKdD4aURD8xPvtVlA+5QEKwpzHdaj+ogeZ+gBOkj4n8YbwviQ4mrVZwxSrKIEUlqK2PTlB8Z+KiTrb6P8AxUrMdw1u83z4D4ElUGJhta5XzSeGF5dRKHOGVYq7n6yYlUaPL/GGwoo+pGijZNhXtA5V032a6Ip8f7xX6v18fHlWsD8hoeU6L+gtsWZxFtu4Am4JE0deO06PvEk7tlA8k45CD35t8eHP6EypLESEuVIPSbQnmVnuPh8T5aXramVtgDcG/ZpzRYY2akaJb+G/BziU3xYpd81v9EbUgw3VLcpVBbUA8kpIKVAAJ3zuST8tMHXpBg0iVLAJU00SnHkTsD+Z1k7gut+cylmCh6GkL5lLDmFKHkNuw+uqWbU581ttuXLdeS3+EKx39TjufidKYHyEOeo6VoBDV5xpcuMo9GU+hR7lKz4j6416PzJ81CY7slbo58oCyNlHYHP/AL9tUNxiSICXY7DslLTqXH4zTxaW+0M8yErG6T2O3pjXrRC4mntR5Ult+W0gB8BwLUknfCviBgZPfGdWEpMpZbQXv8+evXUjRSCfGMzbDt0vf5lmLEm9t9WKMXWusyhpcxtsow6nLb6SMLbcHZSFbgj46R/2iOGqLLrjVZosdxu3Ko4sMNKOVQX07uRVn93uknun5HTj0iuOwYzzKmlSCpSS1zOHCdsEfLt21WcQ7apt6WnKgzWyxDraQw44oZEaUkkMSQfQL8JPmk76eppXNNj87Pbty2pE4Wm40Ovv79nBJ3wrmwK/WoVMvF+oVxqlRC3bdCLqktS5a3RyRuYA9NKlKyTtnGCoAa2HtA0S9bkpDl9XJLphfpBagSYNNClxGW1OLQhxl0KU2slxKkLQnCkFIyN86DU+JVLduB+G/wBaBVKZKU2soUUrZebVjII3BChkH5aMFU4s0Cq21DmXPDXcVTQtTjNutMe5UiM8CQZMjlPPKeWfGdwPERt5syxubI18YuPnmmGOBaWuQPST3bXhQ3SoHsfI6YmjXAadxqpF5NkJauWmQa6sJ7ddP3UofVaHSfnoF3VXJtyV+TWqgiI3JklPMiLGSw0gJSEpSlCRgAAAeu25J0Q6U+X+HPD6pZ8VNrdRozh/y3Utvtj83HNP05AqIy7QnCeDhYpCsbjppA3UC44jMKlvJRb4OWI15y5lXnL+JLzTQP5N6puHl51ixq8ur0ZMJ1b0dcWQxMjJeZfYXjnbUk+SsDOCDq44gbcMOGgHb7OqB+vv7msINLxtD2EO2k+ZTbjYgjsRSuXiHZ0nh/V6Xa1lqtqsV52OirBmSXYZYZUpwBlKvE2VOcuU9gE7HVn7JlDEm+Z9zuIC02/CLsfPYy3j0mfqMrV/LqXbwrkSbOsCXb0douyLUk1aqvE4S2hpZdU4s+uHA2PUgDWk9n2MqPwUqcliJKlSaxcLcVDMV3pPOBtlISErP4SFPE5+GhxdWW4W7Tn6+AVKhz2NLjrbLn+5RbvSjpRQo7aC6FGfDbDjqlc7YU+gEhJOPU+Xy128M25cO20uRJC2lokykFJy4hwJfWOZaCfTzSQrHrocXVTLvoNFRVKzAuKPGbkskk1pLwSrmyMI3wcjY+RAznXfw0j3rV6Q+/RZlV6KX1KcKp7DaQtZUr8K0HJORnfc59do9pdGSXC10kwhrwANiPVKrjZSBUGUxd8dZKuZlR/i7p/mA+Z1p4/KUBad0kZCgcgj4aAdxSb5tiM1UKvIlpjuO9FBxFeUSQSM8qU+QOtfbUq+EQWaiGEJiOoS4EpabCSk9jypXt9ANZk1JcYg4W4rQhqLHCQVQcdfaGhWNWFWvbVObr1wN495C1K6ETPZKuTxKVjcgYA8znbWq4JcV2r6qNbt6exEj1yiqT1lQnFORZLatg40VDmG+xSe2258lT9qqDUra4ouTKdCk0KJWYyJpXGkLSmW+cl5w4VsQs4Kc4Gx/W0VfYFdr8xi6Z09DkmnFTDLU2Q6VudVPMVNJJJPKEqCj8SNcmpI20vWAZ+qaZKTJhWQ9sew7yReVXvepTqb9gO9JqCVywl1QCB9wlsjJUMLVgbEZOc7aA1GrzlMSEopNClgecynNvk/Mq31+jHGzh9C4l2G/bcuQuK4HUSIr6ACW3UZxkHuCCUn4H4a/NWRGfjy3YbzZD7TimloG+FJJBH5g6f6OqOviwu1bly2IE8fVuu3ajTwqn23cSoNYrlsUKmGg3FTXH5FNgqQH47nWBbcaBUDhbbZyAMDOdhp6q7BRUKVIirQFrKSW9+XCwDynPlvpUfY/sZhyHU6fca3Yc6ouRak3T1IAeVDjrICnAoZbQ446AOylJQrGxyW7z31ldISDrrNOiahbdme1BeqSYtJhPzavLjU2LHPK+9KcDaG1fsknudtkjJPkDqttW57cuqI/KtusMVJqM4G3+RC21Nk55SUrAPKcHCsYOCO4xoI+2RPrCeMrka6HGplLaZDtLgQ5nJ02iMc7nhPKtZSrJwTgAZAA12+yq/Rp1ar0mDEk06REpjbCYxml9txtx8KUvdIIKVJT5kePyxpwQ/8PWHb3JQtscKINzUm4ZNyvt0yozmGZDKXWXFdT3ZhxJQCklCwTzBK9sBI5t8nGvii2bVoFap8wVdQYaU4qUz1nFc5UsqO+fFzZ7nsR2Odbn1JwMdzqzpdDqE8gttFloo5w88khKh5Y8zn/wCfGnWkCyoBde9qUqNUH3jJUpYZ5SGkkjnznckeW3YatKhNt12iy4SqjBZiNOGA5lwJDL3YNkHcLzggdzqkv1E+g8P5MdqDTZLS0rXPkypyojLKCdvGnxlXYDH/ALDSpiu1T9KG5ip0toNvpUlxUgc/MkciVdRwY5wnCQ4oZAwTq0EJlOIG1kOaURjCRqvv2urfMS+Kfcwa5PtyJ/pWBge9xz0nfqoBtX8x0FMAaZr2mGpE7g1TqlNp06FKg1pOW5r6Xnih+OrKy4nZYUWkkKHfOsTbPC6TCsXiBLuCO2l5i2IdVpTwOUrQ64HQ4g+uGy2fQkjWk2ZsbM/m7uuuxNdIB80/0g0caIlrOFfBGqb70676ZJT8Oow+g/8A6J0Oz3I1v7M34K30D2TU6KofPqSB/bRJDaxG8ea60XBB2grzvUFzg9YD2P8ADP1eAs+ikyEOgfk7ry4E1SmUriRCkV6kGr0Rxl5iqRwwXcRloIW5yjfCNlkjcBJI1b1+J1uFFxwUjK7futuWB6MTWVIJ+XOy3+eslwxr9VtjiBRK5REtrqEaYjotur5EO8x5C2pR7JUFFJPlnOqSRlokjOoJC7HIHhkg0IBTaLoDbFrr4cWtWjNo1Vp0iSa6FpdRDoLbilhlCxstxS3FN79kgqPYDQ64ABNU4NtwUSHY649wPKcW02VrQFsskEJG57H8tEqmpodwVJ2zbUpc61ZNcqSF3ZR5cZTD8KIW1KeDOByFp5baUFaCQOckAFWwx4N1Jm3+LVfojEVUSjVyQ9PoeRyoWy286hJb/dKAoD+AaS6PccRG3XwI+cLq3SDQYvm8Fa+7KJLj2+6lmsVuppcW0DFchrQhQSdiVKOPD5D469bJt+TNoojPyatT0NO9QNNw1OoWo/rHBxkdtb+qLTJgLaUobqG3rrutlAixFNgEZXnGdOumIZ2rNbCC7sWVr1vVU0ttKqnWqxzPBXRfjFCUnB8XiV33xj466rwvSNwztGnVSv12soTJ+4iU5mIla8pQCpI5lBISkY8RPmNs6ILaQ62kYBOc4znSVe1ndLlwcX6hEbe6kKhITTY6QfDzI3dPzLhUM/ujSjSZiGHTXYnY4msu5d3HHievitDo7SI7VPZg+8OR2nn0uyXlEpB5uUAJylJwkbEjGSSMa7gvxXuG1bTXEtWh0r9GWJaW0OVh8sKUrkJdcK0brcUopJQhK+UFKfLJAbNKiS5sSDSamZk6VJaYZR7uUJJWcZJPbBI/rq9uSZHqLdTgUeU83TaCyhmnIbXypfjpd5XXFgfiWtxaXST647AYM6CNzRHbL5870dr3D6kz1y+04xJpUqnWxQZL9YEBxTkhKz0mXccqOkgp6jnjUjHMlHy20q1x0WXApse5oL7yfGGKkkPHrQZmCSFkHIS4AVpV686Tunero0K4lNO/Y8SrFEhHI4YjLuHE5zglA3GR2102nJrNEuNUeEgRpagpp+PJjhSTygr5VtqGCUqQFDI2UkHy12KmZBfq1V0pf9yIvDupXDw0u2mVmF1JldfQpVbS8pTiY7TyAGWHwDzc2eR1ZP4coTkEKGjlZHtUUaoFuPcVOjQZGcOdOSWsHzADoCO/+ZpLxMlGeqo+9v8Avjiy6qR1T1VLUclRV3JJJJOvJ1a3C4tRUtxeSSdyon/+6rJQslzfqutnLcmplfbErlAvmTa8i2acuROUh5Ds4pSjmA5cRic7qBWFDfHjTylXNr39nVVn2bbVVg1+4IFLuWVLaTITJUEtBIQVIj9b8IWnxKWknAUQnuk4GNYMdV0V/h8200zBcaaRDabAShuox46QFgDYFwpcbV684J3A0PWlNKo7iFVQto5ur7oW1lKiAcHbw5wSN9cZT3iEQOQXXSAnERqn4S0ssNSW8Lju+JmQghxpeD3SoEpVv8d9bV6qzZ9py5lOZPv6W1pS2E82XR6ZUnIOdskYz8NLH7Pt7R7Ru2p8OVREyKW7R2X0xwv/AFtQRGQ4+QTsOdJWMdstJxvnPZxXu5+vyYjFIXIp1KjoHSYcX4ku5POvwklZO2+lWUbpXW2DO6HLMINuq0vDCm3pV61Lh3a1LkU+SDLbVLBdS06EktLIURgglBwQT+HI8xZV+1rPo9PcocuczFjU2JDeRNcT1HDJMh4rKgMklY5goehHkNCebc1zv0L7J+0Kg+wl4ulbq+kVnlSMqUTlQHIMZ7aoJTlZluyZEt0lyQcuyFOcxUd8k77k57nTppyXXLrcFn/iGhtgL8Vr/aHqtujgmzBtx99yAapGZjh4HnSltMhwo37hIWlI+GBrdJt5uRbCOHF0Vn3Ki0mBHkmtqWlpE2guLSvpLX2Q4hxpLfxSQod8aCdcQh+6LTteTEVJplBW1VLgT+JDaHn2+oV/upbUgH+M6OVQTRLeqaLQuilz7qkUOpuKtSjRIyn3psTppUyHiRyhphbikBazjwg7lO6lb9JDRrr5D5xutOguYrn5mUrnHOp02q8SJ0ih0hVJorbTLNLjlgs/6KhsBtzlO+F7rBO5CgTrttBBRwVuHb/H3PSIifjyIkOH+41neJleqtz3/W65W0toqEmYvrNtL50Ncp5A2lQ7pSEhIPnjOtrRI/u3DexKaR46rXp1ZcH+UwhDDZ+XMl3WjDGXGKLeQEKeQRskk3AlamqW65A4rXDYkjZNz0yTSmirsZjCg9FPzUptCR/HpfSFBRCklKvMHYg+mnH9sa2JsSfAvOjBTUxpaJLLiRumSwcg/MoA/wCTS4cZoMQ3MzdVJZDdHumOKtESn8LS1kiQz823gtOPQp9dXfL1zm1A0kF/8hk7x8ECkb1cboDrGbctW+CYThvdl/3lwiS9MoUa5ENwpFK+3KVMCatTEuI5FdVlQy6QOVfgOVAJOCrfVRxqoMmRUPtW13mWH+F1s0oOBtGUuLWorKQfRLfi+IURoJ8E7jct+9Gue8qxaMSWOk9PgJDgbP6hdaOy2we/mM5Hnpp6vb9yL4cXw61dlDvadX6IY0SqQ1NR3pPLnkacbSeRagFrCFpOTnlI2SRjyN/DzXGW7v7tLrUaRKyxX9sa5IN3WxGrEBWzyeV1rmypl0fiQfkfzBB89dlwXlRbVZSmpSj7ytPMiO0OZxQ33I8hkYzoUV+2KhZ1x0WVYVOdn0a5raE+pUhDhbWVMIQHy1nxJdHMFgDcHnGMbax9bYM+GLgpVTerdJXyo96XkuxzjZt9PdCgNh+qfI61qcR1Od+SxqgPpsrc0ebC40UedW2Y1VbVTUOhoNrUnmQh3Hi5lZ/DzHY4Gw3O+lIrlBqb943RCkvtyJVMXNkTX055Vlpw86hnfBUdvnraUCFUKhUWm4EGVMWhaVrQwypwhIUMkhIOB8dU1Qok6r8W7khLcmQIzk+U5OcCClYjl8nASccxUrkSlJ2UpSRq0tOyFxLDqESkmdILOXbwI4eVy6a4iXAaeSem+mIW0p51KCeRToKiEoQgrHjJ/EQlIUQQDRF9lhEBlXvExCStooUPfXnDynyPTYSPLWssfiJwi4TW77nUbkp6q26hCZMamBUtMZCAQ3GStAKSEZOST4lqWs7q1W1j2oeGclwlKbneGe7dMj4/6151kPnqZHnA0hvBaYYxrc9VWOcHrygUhql29f1Uix2EcjEKJX1tYBJOEtOtIGMk7c476CN3WJdtnXQ5VK0iZLcbDr8pyQhSZHKUqSXVAk86cq3cQpaR5kaYChe0XwukSg0/W6tAQr9WbTFhA+fRcWn80HRXqjlscQuF896j1KnVdDLDj0STEcS57s+lCigj9k+RSQMpKkkEEg0FXLC76xkexcEIeEkvCnhzd9xMvxKdCbS1UoiUKCoSZD5ZJBDiArAZBI2cUpHNjwlWinQ/ZqbZW07LqccyW1pUW1VAuLBBzuhhlQHy5zpiaeu2rD4XwXarOp1KadYbelyJjqWveH1IBWpRP4lZ2CQFYACQMAACWu+0LwtjSi01XanUUp7+50xa0fIddxKfyQNW/GTTOOAZdihhDAqyR7MkmVU3KzDqCDP9496DnvjzSi5zc+fvGFDvoEcY+GVYsiqSVSWXBHLgLiFpAWwHCooJKSUqbVhQStJxlJSQlWxYyke1DwyiLB6NztDP4lUyKB/0LB13XvxH4QcWbe9zgXFBRW221pjRamlURMpC8c8dS1jlAXgYOfAtKFjdO/Yqipjf9YJbwU6tjm5apUOHdTq7nFqgVWC2ZFSNVjrS2CB1MKAUkk7YKQQc7YzpmqtxooaKrUmG7PpkqI0soguoCPvQF45lHl/CUgkYGe2l9tWhOW3xsoEVCnn46pyHYjpb+8daJUN0jstJCkKSOykqHbGrGfCqNPDSKjT5cJTjYUhMhhTZUPUcwGdbEVPFM67t2SzKqZ8YACZOiVTh3eCJX2VBp4kMpClsvQkoc5cDKkjG4BOCfXWW4jptS06FLrc2k05QaCREY6KQX3TnlQPXJ3PoAdCCkM+5xf0gqVSco1KZJT74n/WOqwQW2U/rrIyPQZ3OtZaNpy7uuaoSr4pa6ZbtvW0uqU2kLWVqw8FpZU4BuXFFClkHckIGMbEUzGUueK/YqwB1Vlh5qz4F0CRDmN1e5325L/FC3KshCXEYShaFBYST6Lb5lfAADVzxHuu/7M4QqciUWJbSXIMelitVWaF1appbRyJ6TKRlokcy/GcpBUcBW+r+i0WuR+F1jqmXnQ7GnUCjliZUpS2ZEiNzEczTbajyIWUoQFqUSoY5QN1ZVrjNcX6Q3o8tq7a3dUSMOkzPqYCC4f1lNtjZtsnsMZPc+gy4mGpmJOe/v7tLLYcREywWLZbdddSywhTjq1BLaEjJUonAA+Zxpjrat9NV450y0GOV2HbEKJQCpPYuoBdlq/8AuF3Qr4LR48KuTr4qTQcp1pxvtEpUPC9LzyxGf5nilWP2W1aZL2MrUkoam3TVOZyWvmK3V91yHjzuH5hOB/Mda7Zeqx1GyNuX9xyHvwWXUt6xrYNsh/6jM+GXNHXiHbjd1WjNo6uUPLTzxlq/UdTuk/LyPwJ0kKrdfmxavwtkslqcmQ7VbYS5sRKSMSYXzcSnwj9ttP7Wn90vHtWcN3ZjKbwoZXFlsuoeW81sqPISfu3gR2BIAJ9cHWV0NP1rTRuNiTdh/q3f5efFM9IMMEgq2jLR39u//HyJSSEEEgggjuCMEaI3Ce9LDoMZyDfHDOm3KwSSiY2otykZ8jvyrHofCR6nU4j09FzUp/iBTYiIs1t5LF005tOPc5iiQJKU+TLxyfRLnMOxTrFWxSl1u4afRW3ug5OkojocLSnAlS1coJSkFRGSOwJ1ouDZGEPytr2KzSWm7dqdKgyK/dNasy6rd4e1+DTKH1VwZ71Ziyeqw8AHGlt85WpJA2VzlaSBsrcaB3Hu3bl4Z8XaxcVCYkU2g1GUHGZKGueL96ApbDqQCNlFX3ahnGMDWGvG3Ls4aPtRm7kaXHmc2H6JUXVRnCk4KStISkr9U7qA7gZGqW1LzuS15UuTSKgsJmNqbmR30h9iWkgjDra8pX8CRkeR0pBA6M44yCOfuiyPa8YXhFO4qnTXRcNsU6lCK+7SWamioR31IjziytLnUjtAkIaU2p0jKifDuEkFIxca8rpjRlxBXZr8ZQCVR5SxIaUB2BQ6FJx9NX0+kVW1rupCZqKXGp9Ep4hdKpVJEQyg62sycJyXOVS3ncEJxgDGqSqGxmloQufKjKX2cp8hFSZR8FBSWXE/9Wn6SqisRLnfO9r/ADRKTUzxbqsrLZ8NZFdq9Lnu0i17MUIriEKUICYsh1xaHFhLa204B5WVnflH5685F91duK8+7Sbsp6GUtLdWipLDbaXDhBKVNJwFb4331wJptYpFrtRaPeVCXSKytMxI97XCVKCUqR01lwISRgqCmyo7nWu/Su8nJDch+x5EiAhcVXSo8nrMlLLzzvKeTqJIPXOAexQjvvkji1ryWBpG7TwPsglnWss8niPcLOpvmmVBlEd6u1p19Zx0JtLaltqPbG6lE/8ALr0tS4KRQa6K/bFcptArTSkgIbiSY0Goo5h1GJSFAoQCnOFJxg42Gyh3068LdoxQubZVZivsyoDjCn4qOZCYxjgKC8IIcKWnc4GCXPLfPDJvKwJsGRTpVJ6ER6YuWy2ISVLhFRhjlQecc2EtSApR3XlJVudhyRGY2LDbsw+gV4A2H7XZ9pPqVLrr1IuGuLr901+lV6sLKyGnY8mRApjfN4GYyEJCF4TjmUrbJ7E5UfFN5UmKwUs3NUGMDwNU2jojt/0Le2v7ct12K7Q6vTaEy5HRJbcUw20yW2w8tqIknGRhJUy6cYxuNh5d0K/aPVBR6XPt1+o0+n06O2lz3IzFiQltlDoS0tXIEKQ2tI5ceJzqbqGuxQmJtww27beoUmwzGzndxI8iqwcQJkN0OTHrqeir2aUuX0As4B/XSsHZSTtnYj11x1a/osqOtlyzKLMDqch2rtCS4AexSpCW/wA99a5mr1B6GA3YNwRh7n7v72eSO40jox28IdeQU4IY5SSMlK1djqouxmo3wGJNQnW1RY9Eg8sjlqKZAZSAM4DKVcueUYQSTknHfRmvje4CRgHMeQQhEYWksced/MrHP3tcq4aIEWommwkZ6camtIiNpBO4HTAO+BnJOfPWutSqQW2LXtmp0h2oPS2pVVMp2SS3E6iygOPNkgLaSiP1FeJJwScnscfTVWOp9bSapLmKbAPVlrTTY6vgDyvOK/5U/TV5SqZULlvrp08UiVTKlTk0QxqbVUSVx2C2G0KKVcrh5XEocJ5fI6DVVUWG0OVs72ts/dMQU7ySZcwV28GbcuPijxipVSqjbtXt6nTwZMtLBbhJaaJUlptJAACylOGwObB3HfR/uORcFu3LeF2Vvh9X59LrLTKJc1msRYgjxmMhDaGysLAwSSsqSoknCUjGU7uO7LruGRT4VQmvf92hMaDBiI6LMZQ8OG2m8ALJ7kDmJ89f2mtXffFQRSDUajUul4lmdNWpiKkHBW4pZKW0gnGT57DJwNITU75TjeRa3zaE3G9rBhaFouKt72JXYiYFkcM6XbbGQXJrhLsteDnAOcIB8z4ifUb5HLaFrWEoSpalEBKUjJJPYAeZ1ZXVRZduXNU6BO/xNPkrjunkUkKKTjICgDg9xnyI1tuHEH9FaOzf82Ml+qyHVMWnBWnPXlA4VMUD/smT28lOYHZJ00zDGwBmd9O1CcS4kuysr8W68w5ReFUFrryoslFRuTp7h2ouDlZiZ8wyg8p8udTnpp3rCt5q17Tg0ZspUtlGX1j9d1W61fnsPgBoL+yfw2cpkRV21nmkSnlqcZdd3U88rPUfJO580pP8R0wms7pmcRNFG03sbuO927/HTiSudHMMzzVuGRFm/wBu/wDyOfCymvOXHYlxXYslpDzDyChxtYylaSMEH4a9NTWACQbhaxAIsUofGawavw4u/wDSe3IyJsKQ2th2M+nmZqEZQ+8iPjzOOx7nAI3Gwtg0G3qRcVNvulVusU60HXVhqdEHPMoc3lJSxIAST4T2UB94ntvnH6A1ylQK1Sn6ZU46ZEV9OFoP9CD5EdwfLSk8UeHdf4aXDJrFEjs1OlVFJYmRJCMxaoz3LLyR+F0dwoYOfEkg516umqf4k3dMBmP1jeP6t42671guZ/DnWd+UdD+jsP8ATuOzQrxpdSbuW6Lpojlegz6hFhmkwaRWIvVbqjbKeoag+7nAWnDjmRhSUeBJG2s6bV4avRGW6PR1yZNafcfiRZ1ScZkoghZbbdiL2a53FJWtLcjcpASCe5xFwWo25TZt18PJU92lNtLbqdPWsioUgLBStDwG7jJBIDwGCNlhJ72/DXjBUaJXqvNq0qSiJLisuNx6eosjrxUBMVscvZopBQpJ8JSd99LmFwBMZ5aZ/P8Aa0A8HJyHV0UmVQ7lqFKmJfEmPIW2pTzKmnHACQFlKvEOYb7+uq1xKkLUhxKkqScEKGCD8Roo1m5GuIHFlEpC6lNpMOO/KYZqTmHXOjFU64T0SA2pxbXNhBCUqOQO4Ow4tWDDuCRGXR4cSnVxTTlQlzHnGGocyKEIU891m1cilNuKOVdNtS0rCuU99MCowFrXi1whdXiuWoPWldL9GZfp0uK3U6LKOZNPfPgUf20H9Rf7w+urZ2z41TZcq/D+auYhA53YC1BubG/L8Y+I/rriujh3eVtxWpdVoMxEZwLPXaaU42nlWpHiUkEDPLzA5wUkEd9ZqHJfiyUSYchxl9s5Q40spUk/Ajcabjka4bwlnxOBxNNj4Hj8utLQK/d7VcjUj9Lq9SC6+lhSlS3yGSo4BKArOMkaIlccuCBxah2VB4vSKhClraSmqJ+/aRzjbKtwoDfKhsnz7HGHbv41FhMa7aHBryEjAkEdGSB/GkYP1GfjqBvhjLSVJk1+lqPdtTKXUj6gnOuGmY83a4DiP9rgqZGZPYT2jP2PgtzWZVYi8ZU2Y1xbfNHdfTirNgBlDKhzpJWMBX3eMuDw5+A1i75rd2QrvqFAhX3XK6zHfLLL7Ex4JkDyKUhXiBGNxse4215dLhfDJUqdXqoofhabZS0D9SQdf1d/pprK49n0GFQkqGDJID8kj+MjCfoD89cbTMYbucDlsHip+JkfkxhHacv38F6ItBMRlFY4iVR6EysczUIr6s2T8ACTyD94/wBNU91XW7VYjdJp8Vuk0JhXMxAZOxP7bh/XX8TsPL11QzpUqbKclzJD0l9w5W66sqUr5k67bet6u3DJ93oNGqFUdzgpiR1O4+ZAwPqdXc5oG4KMicTicbny4fLqtB1/U55kqGeZJBSR3B8sfHRKg8HKy0mULhqcOlyo6HuanMD3yb1G465HTU22eVtRbQSAtYJ8gde/CFuTHt1Fctu141w3HEraeZC0qWtiP7o4pC08qhyjnC1c37TaBkbZWdUMwktzTLY3XzyWi4N2RBpkCDd1yUtMueXVP0yH9oHqyT01ONcrSRs4otOhCnFpTzIUClSgAdC5ctLsuIiamFEVEhRGFJYoslDnVD2FxJvUeQFOOYQ5HW4U8yDyqQE8+sRcPGBmr++yxFmNPIUY9OBdy63EAS5HUp7cl5iQ0l0KOSrrOgnfXA3R36o+3f3FSTK6M4JNPprCEtTaxygJSllCQAxHAABd5QMbICjpTqnPdik27PQI2NrRZq+aVFRc9Ph3nfqFM0OkMIgLfbURLrryCelGQT+JYSUoU6PwoSM5VjRd4L8P6vxGvBd2XPGbhxGUIYRGYTyswYyR93DYHl4e58gST4lb+XCvh1cHEm4Y9brzLNNpdPQGIcWMjEWmMg5DLCeynD3Kjk5OVEnTZUSlwaNS2KZTY6I8VhPK2hP9ST5k9yfPTFVVDo1uX5x0H6B/9bhs7kgxh6QNh+UNT+s7h/TvO3TeumMyzGjtx47SGmWkBDaEDCUpAwAB6Y196mpryhN8yt0CwsFNTU1NcXVNc9TgQ6lAegVCM3Jivp5XGnBlKh/88/LXRqa61xaQQc1xzQ4WOiV3i5wWrFt1cXlYs+ZGkxSVtyo+77A80upH+tbxsTg7bKBGglW6Xbt0SujU2oNi3W5uHPw0Wpq/aChn3RZ+rZP7Gv0Q0LOKXBa3bvjvuxGY8GY74loU3lh4+pSN0K/eT+R16Sn6ViqbNqjhf+sbf7h6ju2rFfRTUmdMMTP0HZ/afQ8iEiM6n3bw7uuK7KjTKJV4qg/FcIBCh5LbVuhxBG2QVJIOPPXSriLdaLgi12FKhU+bBjusQUwqewwzFDmedTTSUciFqJJKwObJ76LNxWhfvDuMuhyIMet22V5FFrSOvDJ33jvDBaV8UKQfXOsDOt6wq1ILcCqS7Eqyv/DLhCnYSj6NzEJykf8AER/Np6WFzAHyNBB0cMwVyCpjmJbG6zhq05EckQGb4iT3BWIN5NxGE1WDAqr0qc4zUJsFpplpkpx4y3zmQ87uPjnAB1tyRLdqMensV9u3VznpMaGFyYkR9QKwrZ15Dh51LQy4pD3VbyVp5kAYOl2ubh1edvRPfp9CkO01QyiowimXEWPUPNFSPzIOsu1IdERyK26r3Za0uLaSfAVJBAUR2yApQz8TpMUjXZscm+tI+4I+3LbfC+HQ6jUINvmW6zCqZcUzLdZbZdY93bAQCt1LmHJGOdJCSUbDHfLcGuHlpXXR0VCt3I5DeFWYhONlPI0jqKAbScgqdU6QpIDZBbHjVkaH0e46yxRF0ZuaRAVHcj9HkTgNuOodWAcZGVtIP0x21a8KbhoNr3czXa9Q3qwmIEvRGW3+nySELStCjuMjwkeeM5wrGDfqZGxus43+b1zG0uGSPLNMoNRs5qO0qoQLWp1IbL8SY6x7tup8KeX04zig79yVl0lPiUlKT5aqbf4ccJItektypzj02NW1UqPR5tZbU7MSClPXKEspVhRcThGQcZWFZTjQWu65pE+U5Gpc6c1SvdEw0NlRbU6xzrdCHgk8rhStxQzjB5QcDXDPuOrTLsN0KkJaqpkolB5pATyuoxyqA7d0g/PQ20sljZ1rrplbuW54LzqMxGrwrVFt9qPCjOzFVOQhp6dGKUkoaYakEtvcykhGOQkFwEkaIV6XxbMl6dbNTK3nZfvLVP8Ae1FuFDhyY3vMR4IQQ2HUuOIa5iPClP10t8h0uOreeKedaitRIA3Jydaq2uHV6XDD+0IlFej0tIHNUqgtMSGhPqXnSlOPgCfloslOzFje6yqyQ2sAtazxiW2xSKezDqrVMo7cByChc5Lr7Uph5S3HSspAPO244zgjZHIDkDGsfalNum57lnt2ZAmNOyOqp9EN0tNR2FqJKXXMhKGgNsrIGBrQU2gWDRn+nJnTeINXR/uFD5o9PQfR2Wsc6x/w0gfvaIlsWNxA4kRG6SYsWj2whYIpFIb91p6CPN5zdTy/iStXxGjQ0xLS+Ntm7XOyHjqgT1bIyGvN3bGjM9wWIoVLty2JRZo7cG+Lpb/FJUkmi0xXqM497cHlkBsHsF6OfCPgnVa5VVXhfs2bKkyiFuvySRIkDySgf7JvGw7HGwAGilww4PW1Zsdh1bDM6c1uhRbwyyf3Eev7ysn5aJOkqjpaOmu2kOJ/6z/6jZxOfYNVI6KWqzqfpZ+gbf7jt4DLeSuenQolOgswYMdqNGZTyttNpwlI+A176mprzhJcbnVbIAaLBTU1NTXF1TU1NTUUU1NTU1FFNTU1NRRecqPHlR1xpTDT7DgwttxAUlQ+IOx0L724F2fX2XBEaNOWrfp8geYJ/gVun+UjRU1NN0tdUUhvC8jyPEaHmlamigqRaVoPmOB1CUid7P192dNcqFi1eo09Z3K6NOUkK/iZUQT8t9Yu4k3uw8pq87MtC5l58TtQpRp8xX/qs9Mk/Ek6evXw+00+0Wn2kPNnulxIUD9DrUb01G83nhBO9pwn1HgEkejp4/yZjbc4Yh6HxX55SoViSMmpcM7zoqvNdHrLcxr6JebJ/wCvVe5ROFKySLhv+nfuSraadI+qHxn8tP5ULCsycoqk2zTCo91Ns9M/mjGqh/hDYTpyKQ838G5joH99MN6QoD/NI3k13mQqdTXjVrHcyPQpGmaHwqT3uC/6ifJEW2mms/Vb5/tqxiQLFj707hpelaV5LrFZbhtfVLLYP/Vp1GOEVhNHJpDzn/EmOkf31c06xbOgKCott0xK09lLZDhH1VnXD0hQD+aR3/i3yJUENedGsbzJ9Ak4tpm95Dwbsuy7StlecJdp1JVUJaf/AFn+oQfiCNbanez1et3zkVK+6xPnu9w5WJqnCkfutJJx8sgabFltDLYbZQltA7JQkJH5DX1pd3TUbM6eEA73fUfQeBRB0dNJ+dMSNzRhHqfFDOyeCVm26y31432k4jBCXEBDAPwbTsf5idEppttlpLTTaG20DCUISAlI9AB219amsuqrairdimeT5DgNByTtNRwUwtE0DzPE6nmpqamppVMqampqaiimpqamoov/2Q==';

const SHEETS = {
  MEMBERS: 'Members',
  RETIRED: 'Retired_Members',
  TRASH: 'Trash_Members',
  PENDING_REG: 'Pending_Registrations',
  CHANGE_REQ: 'Change_Requests',
  USER_ACCESS: 'User_Access',
  UNITS_MASTER: 'Units_Master',
  ADDRESS_MASTER: 'Address_Master',
  POSTING_HISTORY: 'Posting_History',
  ACTIVITY_LOG: 'Activity_Log',
  EDIT_HISTORY: 'Edit_History',
  NEWS: 'News',
  MESSAGES: 'Messages',
  POLLS: 'Polls',
  VOTES: 'Votes'
};

const DRIVE_FOLDERS = {
  PHOTOS: 'DumkiPolice_Photos',
  SIGNATURES: 'DumkiPolice_Signatures'
};

const DEFAULT_DISTRICT = 'পটুয়াখালী';
const DEFAULT_THANA    = 'দুমকি';
const DEFAULT_DIVISION = 'বরিশাল';
const MAX_PHOTO_BYTES  = 500 * 1024; // সর্বোচ্চ ৫০০ কেবি ছবির লিমিট

// দুমকী উপজেলার ৫টি সরকারি ইউনিয়ন (স্থায়ী ঠিকানার তালিকা)
const DUMKI_UNIONS = [
  '১নং পাংগাশিয়া',
  '২নং লেবুখালী',
  '৩নং মুরাদিয়া',
  '৪নং আংগারিয়া',
  '৫নং শ্রীরামপুর'
];

const POLICE_RANKS = [
  'আইজিপি',
  'অ্যাডিশনাল আইজি',
  'ডিআইজি',
  'অ্যাডিশনাল ডিআইজি',
  'এসপি',
  'অ্যাডিশনাল এসপি',
  'এএসপি',
  'ইন্সপেক্টর (সশস্ত্র)',
  'ইন্সপেক্টর (নিরস্ত্র)',
  'ইন্সপেক্টর (টিটি)',
  'এসআই (সশস্ত্র)',
  'এসআই (নিরস্ত্র)',
  'সার্জেন্ট',
  'টিএসআই',
  'এএসআই (নিরস্ত্র)',
  'এএসআই (সশস্ত্র)',
  'এটিএসআই',
  'নায়েক',
  'কনস্টেবল'
];

const MEMBER_HEADERS = [
  'BP_Number', 'Name_BN', 'Name_EN', 'Rank', 'Designation', 'Brush_No',
  'Main_Unit', 'Unit', 'Sub_Unit', 'Attached_Unit',
  'Mobile', 'Official_Mobile', 'Blood_Group', 'Gender', 'Religion',
  'Recruitment_Date', 'Joining_Rank', 'Unit_Join_Date', 'Promotion_Date',
  'BCS_Batch', 'Retirement_Date', 'Home_District', 'Duty_Comment',
  'Present_Division', 'Present_District', 'Present_Thana', 'Present_Union', 'Present_Village', 'Present_Ward', 'Present_PostOffice', 'Present_PostCode',
  'Perm_Division', 'Perm_District', 'Perm_Thana', 'Perm_Union', 'Perm_Village', 'Perm_Ward', 'Perm_PostOffice', 'Perm_PostCode',
  'NID_No', 'DOB', 'Height', 'Weight', 'Identification_Mark', 'Ethnic_Minority',
  'Father_Name', 'Mother_Name', 'Marital_Status', 'Spouse_Name', 'Spouse_District', 'Emergency_Contact', 'Personal_Email',
  'Education_JSON', 'Family_JSON', 'Training_JSON', 'Experience_JSON',
  'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Signature_File_ID',
  'Account_Status', 'Approved_By', 'Approved_At', 'Created_At', 'Updated_At'
];

const RETIRED_HEADERS = MEMBER_HEADERS.concat(['Retired_Date', 'Retired_Order_No', 'Retired_Remarks', 'Retired_By', 'Recorded_At']);
const TRASH_HEADERS   = MEMBER_HEADERS.concat(['Deleted_By', 'Deleted_At', 'Delete_Reason']);

const PENDING_REG_HEADERS = [
  'Request_ID', 'BP_Number', 'Name_BN', 'Rank', 'Main_Unit', 'Unit', 'Sub_Unit',
  'Mobile', 'Submitted_Data_JSON', 'Temp_Photo_File_ID', 'Status',
  'Requested_At', 'Reviewed_By', 'Reviewed_At', 'Admin_Remarks'
];

const CHANGE_REQ_HEADERS = [
  'Request_ID', 'BP_Number', 'Request_Type', 'Summary_Title', 'Before_JSON', 'After_JSON',
  'Reason', 'Status', 'Requested_At', 'Approved_By', 'Approved_At', 'Admin_Remarks'
];

const USER_ACCESS_HEADERS = [
  'BP_Number', 'Name_BN', 'Password_Hash', 'Password_Salt', 'Role',
  'Permissions_JSON', 'Status', 'Failed_Attempts', 'Lock_Until',
  'Trusted_Devices_JSON', 'Last_Login', 'Created_At', 'Updated_At'
];

const UNITS_MASTER_HEADERS = [
  'Unit_ID', 'Main_Unit', 'Unit_Name', 'Normalized_Key', 'Is_Active', 'Created_By', 'Created_At'
];

const ADDRESS_MASTER_HEADERS = [
  'Address_ID', 'Division', 'District', 'Upazila_Thana', 'Union',
  'Village', 'Ward_No', 'Post_Office', 'Post_Code', 'Normalized_Key', 'Created_At'
];

const POSTING_HISTORY_HEADERS = [
  'History_ID', 'BP_Number', 'From_Main_Unit', 'From_Unit', 'From_Sub_Unit',
  'To_Main_Unit', 'To_Unit', 'To_Sub_Unit', 'Posting_Rank', 'Order_No', 'Effective_Date', 'Leave_Date', 'Approved_By', 'Recorded_At'
];

const ACTIVITY_LOG_HEADERS = [
  'Log_ID', 'Timestamp', 'Actor_BP', 'Actor_Name', 'Actor_Role', 'Action_Type', 'Target_BP', 'Details'
];

const EDIT_HISTORY_HEADERS = [
  'Edit_ID', 'Timestamp', 'Actor_BP', 'Target_BP', 'Changed_Fields_JSON', 'Before_JSON', 'After_JSON', 'Reason'
];

const NEWS_HEADERS = ['News_ID', 'Title', 'Body', 'Priority', 'Is_Active', 'Created_By', 'Created_At'];
const MESSAGES_HEADERS = ['Msg_ID', 'Channel', 'Sender_BP', 'Sender_Name', 'Sender_Rank', 'Target_BP', 'Mention_BP', 'Text', 'Image_File_ID', 'Created_At'];
const POLLS_HEADERS = ['Poll_ID', 'Question', 'Options_JSON', 'Is_Active', 'Created_By', 'Created_At'];
const VOTES_HEADERS = ['Vote_ID', 'Poll_ID', 'Voter_BP', 'Option_Index', 'Voted_At'];

/* ── ইন-মেমরি ও ScriptCache চাঙ্কড ক্যাশিং ইঞ্জিন ── */
const _MEM_SHEET_CACHE = {};
let _DB_VERSION_MEM = null;

function getCacheVersion_() {
  if (_DB_VERSION_MEM) return _DB_VERSION_MEM;
  try {
    const cache = CacheService.getScriptCache();
    let v = cache.get('DB_VERSION_KEY');
    if (!v) {
      v = PropertiesService.getScriptProperties().getProperty('DB_VERSION') || '1';
      cache.put('DB_VERSION_KEY', v, 21600);
    }
    _DB_VERSION_MEM = v;
    return v;
  } catch (e) {
    return '1';
  }
}

function bumpCacheVersion_() {
  Object.keys(_MEM_SHEET_CACHE).forEach(function (k) { delete _MEM_SHEET_CACHE[k]; });
  try {
    const props = PropertiesService.getScriptProperties();
    const cur = Number(props.getProperty('DB_VERSION') || '1') + 1;
    const next = String(cur);
    props.setProperty('DB_VERSION', next);
    CacheService.getScriptCache().put('DB_VERSION_KEY', next, 21600);
    _DB_VERSION_MEM = next;
  } catch (e) {}
}

function cacheGetJson_(key) {
  try {
    const cache = CacheService.getScriptCache();
    const metaRaw = cache.get(key + '_META');
    if (metaRaw) {
      const meta = JSON.parse(metaRaw);
      const keys = [];
      for (let i = 0; i < meta.chunks; i++) keys.push(key + '_' + i);
      const parts = cache.getAll(keys);
      let joined = '';
      for (let i = 0; i < meta.chunks; i++) {
        if (!parts[keys[i]]) return null;
        joined += parts[keys[i]];
      }
      return JSON.parse(joined);
    }
    const single = cache.get(key);
    return single ? JSON.parse(single) : null;
  } catch (e) {
    return null;
  }
}

function cachePutJson_(key, obj, ttlSec) {
  try {
    const cache = CacheService.getScriptCache();
    const ttl = ttlSec || 600;
    const raw = JSON.stringify(obj);
    if (raw.length <= 90000) {
      cache.put(key, raw, ttl);
      return;
    }
    const chunkSize = 85000;
    const chunks = Math.ceil(raw.length / chunkSize);
    if (chunks > 12) return;
    const batch = {};
    for (let i = 0; i < chunks; i++) {
      batch[key + '_' + i] = raw.slice(i * chunkSize, (i + 1) * chunkSize);
    }
    batch[key + '_META'] = JSON.stringify({ chunks: chunks });
    cache.putAll(batch, ttl);
  } catch (e) {}
}

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle(APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getSs_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet_(name, headers) {
  const ss = getSs_();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (headers && headers.length) {
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
      sheet.setFrozenRows(1);
    } else {
      const lastCol = Math.max(1, sheet.getLastColumn());
      const existingHeaders = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(function (h) {
        return String(h || '').trim();
      });
      headers.forEach(function (h) {
        if (existingHeaders.indexOf(h) === -1) {
          const nextCol = sheet.getLastColumn() + 1;
          sheet.getRange(1, nextCol).setValue(h).setFontWeight('bold').setBackground('#1e293b').setFontColor('#f8fafc');
          existingHeaders.push(h);
        }
      });
    }
    const finalLastCol = Math.max(1, sheet.getLastColumn());
    const finalHeaders = sheet.getRange(1, 1, 1, finalLastCol).getDisplayValues()[0];
    const maxRows = Math.max(1, sheet.getMaxRows() - 1);
    TEXT_PRESERVE_COLS.forEach(function (colName) {
      const idx = finalHeaders.indexOf(colName);
      if (idx !== -1) {
        try { sheet.getRange(2, idx + 1, maxRows, 1).setNumberFormat('@'); } catch (e) {}
      }
    });
  }
  return sheet;
}

function setupDatabase() {
  ensureSheet_(SHEETS.MEMBERS, MEMBER_HEADERS);
  ensureSheet_(SHEETS.RETIRED, RETIRED_HEADERS);
  ensureSheet_(SHEETS.TRASH, TRASH_HEADERS);
  ensureSheet_(SHEETS.PENDING_REG, PENDING_REG_HEADERS);
  ensureSheet_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS);
  ensureSheet_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS);
  ensureSheet_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS);
  ensureSheet_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS);
  ensureSheet_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS);
  ensureSheet_(SHEETS.ACTIVITY_LOG, ACTIVITY_LOG_HEADERS);
  ensureSheet_(SHEETS.EDIT_HISTORY, EDIT_HISTORY_HEADERS);
  ensureSheet_(SHEETS.NEWS, NEWS_HEADERS);
  ensureSheet_(SHEETS.MESSAGES, MESSAGES_HEADERS);
  ensureSheet_(SHEETS.POLLS, POLLS_HEADERS);
  ensureSheet_(SHEETS.VOTES, VOTES_HEADERS);

  getOrCreatePrivateFolder_(DRIVE_FOLDERS.PHOTOS);
  getOrCreatePrivateFolder_(DRIVE_FOLDERS.SIGNATURES);

  seedDefaultUnits_();
  seedDefaultAddresses_();
  seedDefaultNews_();
  bumpCacheVersion_();

  return { success: true, message: 'ডাটাবেজ ও শিট কাঠামো সফলভাবে তৈরি হয়েছে।' };
}

function initializeFirstSuperAdmin(bpNumber, nameBn, mobile, password) {
  ensureSheet_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS);
  ensureSheet_(SHEETS.MEMBERS, MEMBER_HEADERS);

  const users = sheetToObjects_(SHEETS.USER_ACCESS);
  const existingSuper = users.some(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
  if (existingSuper) {
    return { success: false, message: 'সিস্টেমে ইতোমধ্যে সক্রিয় সুপার এডমিন রয়েছে।' };
  }

  const bpCheck = validateTenDigitBp_(bpNumber);
  if (!bpCheck.valid) {
    return { success: false, message: bpCheck.message };
  }
  const bp = bpCheck.bp;
  if (!nameBn || !password || String(password).length < 6) {
    return { success: false, message: 'সঠিক নাম ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' };
  }

  const now = nowIso_();
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(password, salt);

  appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
    BP_Number: bp,
    Name_BN: normText_(nameBn),
    Password_Hash: hash,
    Password_Salt: salt,
    Role: 'super_admin',
    Permissions_JSON: JSON.stringify(['ALL']),
    Status: 'Active',
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: '[]',
    Last_Login: '',
    Created_At: now,
    Updated_At: now
  });

  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, {
    BP_Number: bp,
    Name_BN: normText_(nameBn),
    Rank: 'এসআই (নিরস্ত্র)',
    Designation: 'সুপার এডমিন',
    Main_Unit: 'জেলা পুলিশ, পটুয়াখালী',
    Unit: 'দুমকি থানা',
    Sub_Unit: 'প্রশাসন',
    Mobile: normalizeMobile_(mobile || ''),
    Gender: 'পুরুষ',
    Present_Division: DEFAULT_DIVISION,
    Present_District: DEFAULT_DISTRICT,
    Present_Thana: DEFAULT_THANA,
    Perm_Division: DEFAULT_DIVISION,
    Perm_District: DEFAULT_DISTRICT,
    Perm_Thana: DEFAULT_THANA,
    Photo_Uploaded_By_Member: 'FALSE',
    Account_Status: 'চাকুরীরত',
    Approved_By: 'SYSTEM_BOOTSTRAP',
    Approved_At: now,
    Created_At: now,
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(bp, 'super_admin', 'SYSTEM_BOOTSTRAP', bp, 'প্রথম সুপার এডমিন অ্যাকাউন্ট তৈরি হয়েছে');
  return { success: true, message: 'সুপার এডমিন সফলভাবে তৈরি হয়েছে। এখন ১০ ডিজিটের BP নম্বর দিয়ে লগইন করুন।' };
}

function getSystemBootstrapStatus() {
  return getBootstrapBundle('');
}

/**
 * আল্ট্রা-ফাস্ট একক বুটস্ট্র্যাপ কল (Public Data ক্যাশড, ০ অপ্রয়োজনীয় শিট কল)
 */
function getBootstrapBundle(token) {
  const ver = getCacheVersion_();
  const pubKey = 'PUB_BOOT_V' + ver;
  let pubBundle = _MEM_SHEET_CACHE[pubKey] || cacheGetJson_(pubKey);

  if (!pubBundle) {
    const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
    const hasSuperAdmin = users.some(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
    const options = getUnitsAndAddressOptions();
    const newsRes = getNewsTickerItems();
    const pubSummary = getPublicDashboardSummary_();

    pubBundle = {
      needsFirstSuperAdmin: !hasSuperAdmin,
      options: options,
      news: (newsRes && newsRes.items) || [],
      publicSummary: pubSummary
    };
    _MEM_SHEET_CACHE[pubKey] = pubBundle;
    cachePutJson_(pubKey, pubBundle, 600);
  }

  let userObj = null;
  let dashSummary = pubBundle.publicSummary;
  if (token) {
    const verSession = verifyActiveSession(token);
    if (verSession && verSession.success) {
      userObj = verSession.user;
      dashSummary = pubBundle.publicSummary;
    }
  }

  return {
    success: true,
    appTitle: APP_TITLE,
    dbName: DB_NAME,
    whatsappGroupUrl: WHATSAPP_GROUP_URL,
    ranks: POLICE_RANKS,
    dumkiUnions: DUMKI_UNIONS,
    needsFirstSuperAdmin: pubBundle.needsFirstSuperAdmin,
    defaults: {
      division: DEFAULT_DIVISION,
      district: DEFAULT_DISTRICT,
      thana: DEFAULT_THANA
    },
    options: pubBundle.options,
    news: pubBundle.news,
    publicSummary: pubBundle.publicSummary,
    user: userObj,
    dashboard: userObj ? dashSummary : null
  };
}

function seedDefaultUnits_() {
  const sheet = ensureSheet_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS);
  if (sheet.getLastRow() > 1) return;
  const presets = [
    ['জেলা পুলিশ, পটুয়াখালী', 'দুমকি থানা'],
    ['জেলা পুলিশ, পটুয়াখালী', 'পুলিশ সুপারের কার্যালয়, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'পুলিশ লাইন্স, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'ডিবি (জেলা গোয়েন্দা শাখা), পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'ট্রাফিক বিভাগ, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'সদর থানা, পটুয়াখালী'],
    ['জেলা পুলিশ, পটুয়াখালী', 'কোর্টে পুলিশ ও প্রসিকিউশন'],
    ['রেঞ্জ অফিস, বরিশাল', 'ডিআইজি কার্যালয়, বরিশাল রেঞ্জ'],
    ['পিবিআই (PBI)', 'পিবিআই পটুয়াখালী জেলা'],
    ['সিআইডি (CID)', 'সিআইডি পটুয়াখালী জেলা'],
    ['হাইওয়ে পুলিশ', 'হাইওয়ে পুলিশ বরিশাল রিজিওন'],
    ['নৌ পুলিশ', 'নৌ পুলিশ বরিশাল অঞ্চল'],
    ['এপিবিএন (APBn)', 'এপিবিএন ব্যাটালিয়ন'],
    ['পুলিশ হেডকোয়ার্টার্স', 'পুলিশ সদর দপ্তর, ঢাকা']
  ];
  const now = nowIso_();
  const rows = presets.map(function (pair, idx) {
    const key = normKey_(pair[0] + '|' + pair[1]);
    return ['UNIT-' + (1001 + idx), pair[0], pair[1], key, 'TRUE', 'SYSTEM', now];
  });
  sheet.getRange(2, 1, rows.length, UNITS_MASTER_HEADERS.length).setValues(rows);
}

function seedDefaultAddresses_() {
  const sheet = ensureSheet_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS);
  const existing = sheetToObjects_(SHEETS.ADDRESS_MASTER);
  const existingKeys = {};
  existing.forEach(function (a) { existingKeys[a.Normalized_Key] = true; });

  const dumkiUnions = [
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', '১নং পাংগাশিয়া', '', '', 'দুমকি', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', '২নং লেবুখালী', '', '', 'লেবুখালী', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', '৩নং মুরাদিয়া', '', '', 'মুরাদিয়া', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', '৪নং আংগারিয়া', '', '', 'আংগারিয়া', '৮৬০২'],
    ['বরিশাল', 'পটুয়াখালী', 'দুমকি', '৫নং শ্রীরামপুর', '', '', 'দুমকি', '৮৬০২']
  ];
  const now = nowIso_();
  const toAdd = [];
  dumkiUnions.forEach(function (a, i) {
    const key = normKey_(a.slice(0, 6).join('|'));
    if (!existingKeys[key]) {
      toAdd.push(['ADDR-' + (Date.now() + i), a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], key, now]);
    }
  });
  if (toAdd.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, toAdd.length, ADDRESS_MASTER_HEADERS.length).setValues(toAdd);
  }
}

function seedDefaultNews_() {
  const sheet = ensureSheet_(SHEETS.NEWS, NEWS_HEADERS);
  if (sheet.getLastRow() > 1) return;
  appendObjectRow_(SHEETS.NEWS, NEWS_HEADERS, {
    News_ID: 'NEWS-1001',
    Title: 'স্বাগতম: Dumki Upzila Police Member Portal (DUPMP)',
    Body: 'পটুয়াখালী জেলা পুলিশের দুমকি উপজেলা পুলিশ সদস্যদের তথ্য হালনাগাদ ও অনুমোদনের জন্য ১০ ডিজিটের BP নম্বর দিয়ে সাইন-ইন বা নিবন্ধন করুন।',
    Priority: 'high',
    Is_Active: 'TRUE',
    Created_By: 'SYSTEM',
    Created_At: nowIso_()
  });
}

/* ── সাধারণ, বিপি নম্বর ও ইউনিয়ন নরমালাইজেশন হেল্পার ── */
function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd HH:mm:ss');
}

function normText_(v) {
  return String(v == null ? '' : v).replace(/\\s+/g, ' ').trim();
}

function normKey_(v) {
  return normText_(v).toLowerCase();
}

function bnToEnDigits_(v) {
  const bnDigits = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
  return String(v == null ? '' : v).replace(/[০-৯]/g, function (d) { return bnDigits[d]; });
}

/**
 * ম্যাচিং/লুকআপের জন্য (লিগ্যাসি BP8404094116, নতুন 8404094116 এবং শুরুর 0 হারানো 9-ডিজিট সংখ্যা ঠিক করে)
 */
function normalizeBp_(v) {
  let s = bnToEnDigits_(v).replace(/\\s+/g, '').toUpperCase();
  s = s.replace(/^BP(?=\\d{1,10}$)/, '');
  if (/^\\d{1,9}$/.test(s)) {
    while (s.length < 10) s = '0' + s;
  }
  return s;
}

/**
 * নতুন এন্ট্রির জন্য কঠোর ১০ ডিজিট সংখ্যা যাচাই (সামনে BP বা অন্য অক্ষর গ্রহণযোগ্য নয়)
 */
function validateTenDigitBp_(v) {
  const raw = bnToEnDigits_(v).replace(/\\s+/g, '');
  if (!raw) {
    return { valid: false, bp: '', message: 'বিপি নং প্রদান করুন (শুধুমাত্র ১০ ডিজিটের ইংরেজি সংখ্যা)।' };
  }
  if (/^bp/i.test(raw)) {
    return { valid: false, bp: '', message: 'বিপি নং-এর সামনে "BP" লেখা যাবে না। শুধুমাত্র ১০ ডিজিটের সংখ্যা দিন (যেমন: 9012345678)।' };
  }
  if (!/^\\d{10}$/.test(raw)) {
    return { valid: false, bp: '', message: 'বিপি নং অবশ্যই ঠিক ১০ ডিজিটের সংখ্যা হতে হবে (যেমন: 9012345678)।' };
  }
  return { valid: true, bp: raw, message: '' };
}

/**
 * দুমকি উপজেলার ৫টি ইউনিয়নের বানান ও নম্বর একীভূত করে (পুরোনো ডেটা সহ)
 */
function normalizeDumkiUnion_(val) {
  const s = normText_(val);
  if (!s) return '';
  if (s.indexOf('পাংগা') !== -1 || s.indexOf('পাঙ্গা') !== -1 || s.indexOf('পাঙ্গাসি') !== -1) return DUMKI_UNIONS[0];
  if (s.indexOf('লেবুখালী') !== -1) return DUMKI_UNIONS[1];
  if (s.indexOf('মুরাদি') !== -1) return DUMKI_UNIONS[2];
  if (s.indexOf('আংগা') !== -1 || s.indexOf('আঙ্গা') !== -1 || s.indexOf('আংগ্রা') !== -1) return DUMKI_UNIONS[3];
  if (s.indexOf('শ্রীরামপুর') !== -1) return DUMKI_UNIONS[4];
  return s;
}

const MOBILE_TEXT_COLS = ['Mobile', 'Official_Mobile', 'Emergency_Contact'];
const BP_TEXT_COLS = ['BP_Number', 'Actor_BP', 'Target_BP', 'Sender_BP', 'Mention_BP', 'Voter_BP'];
const TEXT_PRESERVE_COLS = BP_TEXT_COLS.concat(MOBILE_TEXT_COLS).concat(['NID_No', 'Brush_No']);

function normalizeMobile_(v) {
  let s = bnToEnDigits_(v).trim();
  if (!s) return '';
  s = s.replace(/[^\\d+]/g, '');
  const m88 = s.match(/^\\+?88(01\\d{9})$/);
  if (m88) return m88[1];
  if (/^1\\d{9}$/.test(s)) return '0' + s;
  return s;
}

function toBanglaNumber_(v) {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(v == null ? '' : v).replace(/\\d/g, function (d) { return bn[Number(d)]; });
}

function parseFlexDate_(str) {
  if (!str) return null;
  const s = String(str).trim();
  const ymd = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
  const dmy = s.match(/^(\\d{1,2})[\\/\\-](\\d{1,2})[\\/\\-](\\d{4})/);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function calcDurationObj_(startStr, endStr) {
  const start = parseFlexDate_(startStr);
  if (!start) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '-' };
  const end = endStr ? parseFlexDate_(endStr) : new Date();
  if (!end) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '-' };
  if (end < start) return { years: 0, months: 0, days: 0, totalMonths: 0, text: '০ দিন' };
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months--;
    days += new Date(end.getFullYear(), end.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  years = Math.max(0, years);
  months = Math.max(0, months);
  days = Math.max(0, days);
  const parts = [];
  if (years > 0) parts.push(toBanglaNumber_(years) + ' বছর');
  if (months > 0) parts.push(toBanglaNumber_(months) + ' মাস');
  parts.push(toBanglaNumber_(days) + ' দিন');
  return {
    years: years,
    months: months,
    days: days,
    totalMonths: years * 12 + months + (days / 30),
    text: parts.join(' ')
  };
}

function calcRetirementDate_(dobStr) {
  if (!dobStr) return '';
  const m = String(dobStr).trim().match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})/);
  let y, mo, da;
  if (m) {
    y = Number(m[1]) + 59;
    mo = Number(m[2]);
    da = Number(m[3]);
  } else {
    const d = parseFlexDate_(dobStr);
    if (!d) return '';
    y = d.getFullYear() + 59;
    mo = d.getMonth() + 1;
    da = d.getDate();
  }
  const maxDay = new Date(y, mo, 0).getDate();
  if (da > maxDay) da = maxDay;
  return y + '-' + (mo < 10 ? '0' + mo : String(mo)) + '-' + (da < 10 ? '0' + da : String(da));
}

function safeJsonParse_(str, fallback) {
  try {
    if (str === null || str === undefined || str === '') return fallback;
    let parsed = typeof str === 'string' ? JSON.parse(str) : str;
    if (typeof parsed === 'string') {
      try { parsed = JSON.parse(parsed); } catch (e2) {}
    }
    if (parsed === null || parsed === undefined) return fallback;
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch (e) {
    return fallback;
  }
}

function sheetToObjects_(sheetName) {
  const ss = getSs_();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const range = sheet.getDataRange();
  const data = range.getValues();
  const displayData = range.getDisplayValues();
  const headers = displayData[0];
  const out = [];
  for (let r = 1; r < data.length; r++) {
    const obj = { _rowIndex: r + 1 };
    let empty = true;
    for (let c = 0; c < headers.length; c++) {
      const colName = String(headers[c] || '').trim();
      let val = data[r][c];
      const disp = displayData[r][c];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, 'Asia/Dhaka', 'yyyy-MM-dd');
      } else if (BP_TEXT_COLS.indexOf(colName) !== -1) {
        const rawBp = (disp !== undefined && disp !== '') ? disp : val;
        val = rawBp ? normalizeBp_(rawBp) : '';
      } else if (TEXT_PRESERVE_COLS.indexOf(colName) !== -1) {
        val = (disp !== undefined && disp !== '') ? String(disp) : (val === undefined || val === null ? '' : String(val));
      }
      obj[colName] = val === undefined || val === null ? '' : String(val);
      if (obj[colName] !== '') empty = false;
    }
    if (!empty) out.push(obj);
  }
  return out;
}

function sheetToObjectsCached_(sheetName) {
  if (_MEM_SHEET_CACHE[sheetName]) return _MEM_SHEET_CACHE[sheetName];
  const ver = getCacheVersion_();
  const cKey = 'SH_V' + ver + '_' + sheetName;
  const cached = cacheGetJson_(cKey);
  if (cached) {
    _MEM_SHEET_CACHE[sheetName] = cached;
    return cached;
  }
  const rows = sheetToObjects_(sheetName);
  _MEM_SHEET_CACHE[sheetName] = rows;
  cachePutJson_(cKey, rows, 600);
  return rows;
}

function formatTextCols_(sheet, rowIdx, actualHeaders) {
  TEXT_PRESERVE_COLS.forEach(function (colName) {
    const cIdx = actualHeaders.indexOf(colName);
    if (cIdx !== -1) {
      sheet.getRange(rowIdx, cIdx + 1).setNumberFormat('@');
    }
  });
}

function appendObjectRow_(sheetName, headers, obj) {
  const sheet = ensureSheet_(sheetName, headers);
  const actualHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const nextRow = sheet.getLastRow() + 1;
  formatTextCols_(sheet, nextRow, actualHeaders);
  const row = actualHeaders.map(function (h) {
    let val = obj[h] !== undefined && obj[h] !== null ? obj[h] : '';
    if (MOBILE_TEXT_COLS.indexOf(h) !== -1 && val !== '') val = String(normalizeMobile_(val));
    else if (BP_TEXT_COLS.indexOf(h) !== -1 && val !== '') val = String(normalizeBp_(val));
    else if (TEXT_PRESERVE_COLS.indexOf(h) !== -1 && val !== '') val = String(val);
    return val;
  });
  sheet.getRange(nextRow, 1, 1, actualHeaders.length).setValues([row]);
  delete _MEM_SHEET_CACHE[sheetName];
}

function updateRowByKey_(sheetName, headers, keyCol, keyVal, patchObj) {
  const sheet = ensureSheet_(sheetName, headers);
  const lastCol = sheet.getLastColumn();
  const actualHeaders = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  const keyIdx = actualHeaders.indexOf(keyCol);
  if (keyIdx === -1) return false;
  const range = sheet.getDataRange();
  const rows = range.getValues();
  const displayRows = range.getDisplayValues();
  const targetKey = keyCol === 'BP_Number' ? normalizeBp_(keyVal) : String(keyVal).trim();
  for (let r = 1; r < rows.length; r++) {
    const rawKeyCell = displayRows[r][keyIdx] || rows[r][keyIdx];
    const cellKey = keyCol === 'BP_Number' ? normalizeBp_(rawKeyCell) : String(rawKeyCell).trim();
    if (cellKey === targetKey) {
      formatTextCols_(sheet, r + 1, actualHeaders);
      const updatedRow = actualHeaders.map(function (h, c) {
        let val = Object.prototype.hasOwnProperty.call(patchObj, h)
          ? patchObj[h]
          : (TEXT_PRESERVE_COLS.indexOf(h) !== -1 && displayRows[r][c] ? displayRows[r][c] : rows[r][c]);
        if (MOBILE_TEXT_COLS.indexOf(h) !== -1 && val !== '' && val != null) val = String(normalizeMobile_(val));
        else if (BP_TEXT_COLS.indexOf(h) !== -1 && val !== '' && val != null) val = String(normalizeBp_(val));
        else if (TEXT_PRESERVE_COLS.indexOf(h) !== -1 && val !== '' && val != null) val = String(val);
        return val;
      });
      sheet.getRange(r + 1, 1, 1, actualHeaders.length).setValues([updatedRow]);
      delete _MEM_SHEET_CACHE[sheetName];
      return true;
    }
  }
  return false;
}

function deleteRowByKey_(sheetName, headers, keyCol, keyVal) {
  const sheet = ensureSheet_(sheetName, headers);
  const actualHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const keyIdx = actualHeaders.indexOf(keyCol);
  if (keyIdx === -1) return false;
  const range = sheet.getDataRange();
  const rows = range.getValues();
  const displayRows = range.getDisplayValues();
  const targetKey = keyCol === 'BP_Number' ? normalizeBp_(keyVal) : String(keyVal).trim();
  for (let r = 1; r < rows.length; r++) {
    const rawKeyCell = displayRows[r][keyIdx] || rows[r][keyIdx];
    const cellKey = keyCol === 'BP_Number' ? normalizeBp_(rawKeyCell) : String(rawKeyCell).trim();
    if (cellKey === targetKey) {
      sheet.deleteRow(r + 1);
      delete _MEM_SHEET_CACHE[sheetName];
      return true;
    }
  }
  return false;
}

/**
 * সুপার এডমিন ইউটিলিটি: বিদ্যমান শিটের পুরোনো 'BP...' প্রিফিক্স, শুরুর '0' হারানো বিপি ও ইউনিয়ন বানান একীভূত করে
 */
function migrateLegacyBpAndUnions(token) {
  const s = requireRole_(token, ['super_admin']);
  const ss = getSs_();
  let updatedCount = 0;

  [SHEETS.MEMBERS, SHEETS.RETIRED, SHEETS.TRASH, SHEETS.USER_ACCESS, SHEETS.PENDING_REG, SHEETS.CHANGE_REQ, SHEETS.POSTING_HISTORY].forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return;
    const range = sh.getDataRange();
    const vals = range.getValues();
    const disp = range.getDisplayValues();
    const hdr = disp[0];
    const bpIdx = hdr.indexOf('BP_Number');
    const unionIdx = hdr.indexOf('Perm_Union');
    let dirty = false;

    if (bpIdx !== -1) {
      sh.getRange(2, bpIdx + 1, Math.max(1, sh.getLastRow() - 1), 1).setNumberFormat('@');
    }

    for (let r = 1; r < vals.length; r++) {
      if (bpIdx !== -1 && (disp[r][bpIdx] || vals[r][bpIdx])) {
        const prevStr = String(disp[r][bpIdx] || vals[r][bpIdx]).trim();
        const cleanBp = normalizeBp_(prevStr);
        if (cleanBp !== prevStr || typeof vals[r][bpIdx] === 'number') {
          vals[r][bpIdx] = String(cleanBp);
          dirty = true;
          updatedCount++;
        }
      }
      if (unionIdx !== -1 && vals[r][unionIdx]) {
        const cleanUnion = normalizeDumkiUnion_(vals[r][unionIdx]);
        if (cleanUnion !== String(vals[r][unionIdx]).trim()) {
          vals[r][unionIdx] = cleanUnion;
          dirty = true;
          updatedCount++;
        }
      }
    }
    if (dirty) range.setValues(vals);
  });

  seedDefaultAddresses_();
  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'MIGRATE_BP_UNIONS', '', 'মোট হালনাগাদ: ' + updatedCount);
  return { success: true, message: 'ডেটা সমন্বয় সম্পন্ন! ' + toBanglaNumber_(updatedCount) + 'টি ফিল্ড আধুনিক ফরম্যাটে আপডেট হয়েছে।' };
}
`;

const AUTH_SECURITY_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: auth_security.gs
 * 10-Digit BP Authentication, Direct Sign-Up, Password Reset, Login Lockout,
 * Session Management & 3-Tier Server-Enforced RBAC
 * ═══════════════════════════════════════════════════════════════════════
 */

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const SESSION_CACHE_SECONDS = 21600;
const SESSION_PROP_PREFIX = 'SESS_';

const ALL_ADMIN_PERMISSIONS = [
  'VIEW_SENSITIVE_FIELDS',
  'APPROVE_REGISTRATIONS',
  'APPROVE_CHANGES',
  'MANAGE_MEMBERS',
  'MANAGE_UNITS',
  'MANAGE_ADDRESSES',
  'EXPORT_SENSITIVE_REPORTS',
  'MANAGE_NEWS',
  'VIEW_AUDIT_LOGS'
];

function hashPassword_(plain, salt) {
  const raw = String(salt) + '::DUMKI_POLICE::' + String(plain);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return digest.map(function (b) {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function createSessionToken_(userRow) {
  const token = 'DMP_' + Utilities.getUuid().replace(/-/g, '') + '_' + Date.now();
  const now = Date.now();
  const cleanBp = normalizeBp_(userRow.BP_Number);
  const payload = {
    bp: cleanBp,
    name: userRow.Name_BN,
    role: userRow.Role,
    permissions: safeJsonParse_(userRow.Permissions_JSON, []),
    issuedAt: now,
    lastSeen: now,
    expiresAt: now + SESSION_TTL_MS
  };
  const json = JSON.stringify(payload);
  PropertiesService.getScriptProperties().setProperty(SESSION_PROP_PREFIX + token, json);
  CacheService.getScriptCache().put('SESSION_' + token, json, SESSION_CACHE_SECONDS);
  return { token: token, session: payload };
}

function getSession_(token) {
  if (!token) return null;
  const tk = String(token);
  const cache = CacheService.getScriptCache();
  let raw = cache.get('SESSION_' + tk);
  let fromProps = false;
  if (!raw) {
    raw = PropertiesService.getScriptProperties().getProperty(SESSION_PROP_PREFIX + tk);
    fromProps = true;
  }
  if (!raw) return null;
  const s = safeJsonParse_(raw, null);
  if (!s || !s.bp) return null;

  const now = Date.now();
  if (s.expiresAt && s.expiresAt < now) {
    cache.remove('SESSION_' + tk);
    PropertiesService.getScriptProperties().deleteProperty(SESSION_PROP_PREFIX + tk);
    return null;
  }

  if (!s.lastSeen || (now - s.lastSeen) > 24 * 60 * 60 * 1000) {
    s.lastSeen = now;
    s.expiresAt = now + SESSION_TTL_MS;
    const updatedJson = JSON.stringify(s);
    PropertiesService.getScriptProperties().setProperty(SESSION_PROP_PREFIX + tk, updatedJson);
    cache.put('SESSION_' + tk, updatedJson, SESSION_CACHE_SECONDS);
  } else if (fromProps) {
    cache.put('SESSION_' + tk, raw, SESSION_CACHE_SECONDS);
  }
  return s;
}

function requireSession_(token) {
  const s = getSession_(token);
  if (!s || !s.bp) {
    throw new Error('আপনার সেশন মেয়াদোত্তীর্ণ বা অবৈধ। অনুগ্রহ করে পুনরায় লগইন করুন।');
  }
  return s;
}

function requireRole_(token, allowedRoles) {
  const s = requireSession_(token);
  if (allowedRoles.indexOf(s.role) === -1) {
    throw new Error('এই কার্যক্রমের জন্য আপনার প্রয়োজনীয় অনুমতি নেই।');
  }
  return s;
}

function hasPermission_(session, permKey) {
  if (!session) return false;
  if (session.role === 'super_admin') return true;
  if (session.role !== 'admin') return false;
  const perms = session.permissions || [];
  return perms.indexOf('ALL') !== -1 || perms.indexOf(permKey) !== -1;
}

function requirePermission_(token, permKey) {
  const s = requireSession_(token);
  if (!hasPermission_(s, permKey)) {
    throw new Error('অনুমতি নেই: ' + permKey);
  }
  return s;
}

function loginWithBp(bpInput, password, deviceId, deviceLabel) {
  const bpCheck = validateTenDigitBp_(bpInput);
  if (!bpCheck.valid) {
    return { success: false, message: bpCheck.message };
  }
  const bp = bpCheck.bp;
  if (!password) {
    return { success: false, message: 'পাসওয়ার্ড দিন।' };
  }

  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const user = users.find(function (u) { return normalizeBp_(u.BP_Number) === bp; });

  if (!user) {
    return { success: false, message: 'BP নম্বর বা পাসওয়ার্ড সঠিক নয়।' };
  }
  if (user.Status === 'Pending') {
    return { success: false, message: 'আপনার নিবন্ধন এখনো সুপার এডমিনের অনুমোদনের অপেক্ষায় রয়েছে।' };
  }
  if (user.Status === 'Rejected') {
    return { success: false, message: 'আপনার নিবন্ধন আবেদনটি বাতিল করা হয়েছে।' };
  }
  if (user.Status === 'Suspended') {
    return { success: false, message: 'আপনার অ্যাকাউন্টটি সাময়িকভাবে স্থগিত রয়েছে।' };
  }
  if (user.Lock_Until) {
    const lockUntilMs = Number(user.Lock_Until);
    if (lockUntilMs > Date.now()) {
      const remMin = Math.ceil((lockUntilMs - Date.now()) / 60000);
      return { success: false, message: 'অতিরিক্ত ভুল চেষ্টার কারণে অ্যাকাউন্ট ' + toBanglaNumber_(remMin) + ' মিনিটের জন্য লক করা হয়েছে।' };
    }
  }

  const calcHash = hashPassword_(password, user.Password_Salt);
  if (calcHash !== user.Password_Hash) {
    const fails = Number(user.Failed_Attempts || 0) + 1;
    const patch = { Failed_Attempts: fails, Updated_At: nowIso_() };
    if (fails >= MAX_LOGIN_ATTEMPTS) {
      patch.Lock_Until = String(Date.now() + LOCK_MINUTES * 60000);
      patch.Failed_Attempts = 0;
    }
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, patch);
    bumpCacheVersion_();
    const left = Math.max(0, MAX_LOGIN_ATTEMPTS - fails);
    logActivity_(bp, user.Role, 'LOGIN_FAILED', bp, 'ভুল পাসওয়ার্ড প্রচেষ্টা');
    return {
      success: false,
      message: left > 0
        ? 'ভুল পাসওয়ার্ড। আর ' + toBanglaNumber_(left) + ' বার চেষ্টা করতে পারবেন।'
        : '৫ বার ভুল পাসওয়ার্ডের কারণে অ্যাকাউন্ট ১৫ মিনিটের জন্য লক হয়েছে।'
    };
  }

  const devices = safeJsonParse_(user.Trusted_Devices_JSON, []);
  if (deviceId) {
    const idx = devices.findIndex(function (d) { return d.id === deviceId; });
    const devObj = { id: String(deviceId), label: normText_(deviceLabel || 'Web Browser'), lastSeen: nowIso_() };
    if (idx === -1) devices.push(devObj); else devices[idx] = devObj;
  }

  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, {
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: JSON.stringify(devices.slice(-10)),
    Last_Login: nowIso_(),
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();

  const created = createSessionToken_(user);
  logActivity_(created.session.bp, user.Role, 'LOGIN', created.session.bp, 'সফলভাবে লগইন করেছেন');

  const dashRes = getDashboardStats(created.token);

  return {
    success: true,
    token: created.token,
    user: {
      bpNumber: created.session.bp,
      nameBn: user.Name_BN,
      role: user.Role,
      permissions: created.session.permissions
    },
    dashboard: dashRes && dashRes.summary
  };
}

function logoutSession(token) {
  const tk = String(token || '');
  const s = getSession_(tk);
  if (s) logActivity_(s.bp, s.role, 'LOGOUT', s.bp, 'লগআউট করেছেন');
  if (tk) {
    CacheService.getScriptCache().remove('SESSION_' + tk);
    PropertiesService.getScriptProperties().deleteProperty(SESSION_PROP_PREFIX + tk);
  }
  return { success: true };
}

function verifyActiveSession(token) {
  const s = getSession_(token);
  if (!s) return { success: false };
  return {
    success: true,
    user: {
      bpNumber: s.bp,
      nameBn: s.name,
      role: s.role,
      permissions: s.permissions
    }
  };
}

function submitMemberSignup(formData) {
  const p = formData || {};
  const bpCheck = validateTenDigitBp_(p.BP_Number || p.bpNumber);
  if (!bpCheck.valid) {
    return { success: false, message: bpCheck.message };
  }
  const bp = bpCheck.bp;
  const nameBn = normText_(p.Name_BN || p.nameBn);
  const rank = normText_(p.Rank || p.rank);
  const mobile = normalizeMobile_(p.Mobile || p.mobile);
  const mainUnit = normText_(p.Main_Unit || p.mainUnit);
  const unit = normText_(p.Unit || p.unit);

  if (!nameBn || !rank || !mobile) {
    return { success: false, message: 'নাম, পদবী ও মোবাইল নম্বর বাধ্যতামূলক।' };
  }
  if (!mainUnit || !unit) {
    return { success: false, message: 'Main Unit ও Unit নির্বাচন করুন।' };
  }
  if (!p.password || String(p.password).length < 6) {
    return { success: false, message: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' };
  }

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const pendings = sheetToObjectsCached_(SHEETS.PENDING_REG);

  if (members.some(function (m) { return normalizeBp_(m.BP_Number) === bp; }) ||
      retired.some(function (m) { return normalizeBp_(m.BP_Number) === bp; }) ||
      users.some(function (u) { return normalizeBp_(u.BP_Number) === bp && u.Status !== 'Rejected'; }) ||
      pendings.some(function (x) { return normalizeBp_(x.BP_Number) === bp && x.Status === 'Pending'; })) {
    return { success: false, message: 'এই ১০ ডিজিটের বিপি নং (' + bp + ') দিয়ে ইতোমধ্যে নিবন্ধন বা আবেদন রয়েছে।' };
  }

  let tempPhotoId = '';
  if (p.photoBase64) {
    tempPhotoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp + '_PENDING', p.photoBase64, p.photoMime || 'image/jpeg');
  }

  const now = nowIso_();
  const reqId = 'REG-' + Date.now();
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(p.password, salt);
  const dob = normText_(p.DOB || p.dob || '');

  const sanitizedData = {
    BP_Number: bp,
    Name_BN: nameBn,
    Name_EN: normText_(p.Name_EN || p.nameEn || ''),
    Rank: rank,
    Designation: normText_(p.Designation || p.designation || rank || ''),
    Brush_No: normText_(p.Brush_No || p.brushNo || ''),
    Main_Unit: mainUnit,
    Unit: unit,
    Sub_Unit: normText_(p.Sub_Unit || p.subUnit || ''),
    Attached_Unit: normText_(p.Attached_Unit || p.attachedUnit || ''),
    Mobile: mobile,
    Official_Mobile: normalizeMobile_(p.Official_Mobile || p.officialMobile || ''),
    Blood_Group: normText_(p.Blood_Group || p.bloodGroup || ''),
    Gender: normText_(p.Gender || p.gender || 'পুরুষ'),
    Religion: normText_(p.Religion || p.religion || ''),
    Recruitment_Date: normText_(p.Recruitment_Date || p.recruitmentDate || ''),
    Joining_Rank: normText_(p.Joining_Rank || p.joiningRank || rank || ''),
    Unit_Join_Date: normText_(p.Unit_Join_Date || p.unitJoinDate || ''),
    Promotion_Date: normText_(p.Promotion_Date || p.promotionDate || ''),
    BCS_Batch: normText_(p.BCS_Batch || p.bcsBatch || ''),
    Retirement_Date: dob ? calcRetirementDate_(dob) : normText_(p.Retirement_Date || p.retirementDate || ''),
    Home_District: normText_(p.Home_District || p.homeDistrict || DEFAULT_DISTRICT),
    Duty_Comment: normText_(p.Duty_Comment || p.dutyComment || ''),
    Present_Division: normText_(p.Present_Division || p.presentDivision || DEFAULT_DIVISION),
    Present_District: normText_(p.Present_District || p.presentDistrict || DEFAULT_DISTRICT),
    Present_Thana: normText_(p.Present_Thana || p.presentThana || DEFAULT_THANA),
    Present_Union: normText_(p.Present_Union || p.presentUnion || ''),
    Present_Village: normText_(p.Present_Village || p.presentVillage || ''),
    Present_Ward: normText_(p.Present_Ward || p.presentWard || ''),
    Present_PostOffice: normText_(p.Present_PostOffice || p.presentPostOffice || ''),
    Present_PostCode: normText_(p.Present_PostCode || p.presentPostCode || ''),
    Perm_Division: DEFAULT_DIVISION,
    Perm_District: DEFAULT_DISTRICT,
    Perm_Thana: DEFAULT_THANA,
    Perm_Union: normalizeDumkiUnion_(p.Perm_Union || p.permUnion || ''),
    Perm_Village: normText_(p.Perm_Village || p.permVillage || ''),
    Perm_Ward: normText_(p.Perm_Ward || p.permWard || ''),
    Perm_PostOffice: normText_(p.Perm_PostOffice || p.permPostOffice || ''),
    Perm_PostCode: normText_(p.Perm_PostCode || p.permPostCode || ''),
    NID_No: normText_(p.NID_No || p.nidNo || ''),
    DOB: dob,
    Height: normText_(p.Height || p.height || ''),
    Weight: normText_(p.Weight || p.weight || ''),
    Identification_Mark: normText_(p.Identification_Mark || p.identificationMark || ''),
    Ethnic_Minority: normText_(p.Ethnic_Minority || p.ethnicMinority || 'না'),
    Father_Name: normText_(p.Father_Name || p.fatherName || ''),
    Mother_Name: normText_(p.Mother_Name || p.motherName || ''),
    Marital_Status: normText_(p.Marital_Status || p.maritalStatus || ''),
    Spouse_Name: normText_(p.Spouse_Name || p.spouseName || ''),
    Spouse_District: normText_(p.Spouse_District || p.spouseDistrict || ''),
    Emergency_Contact: normalizeMobile_(p.Emergency_Contact || p.emergencyContact || ''),
    Personal_Email: normText_(p.Personal_Email || p.personalEmail || ''),
    Education_JSON: typeof p.Education_JSON === 'string' ? p.Education_JSON : JSON.stringify(p.Education_JSON || []),
    Family_JSON: typeof p.Family_JSON === 'string' ? p.Family_JSON : JSON.stringify(p.Family_JSON || []),
    Training_JSON: typeof p.Training_JSON === 'string' ? p.Training_JSON : JSON.stringify(p.Training_JSON || []),
    Experience_JSON: typeof p.Experience_JSON === 'string' ? p.Experience_JSON : JSON.stringify(p.Experience_JSON || []),
    Account_Status: normText_(p.Account_Status || 'চাকুরীরত')
  };

  appendObjectRow_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, {
    Request_ID: reqId,
    BP_Number: bp,
    Name_BN: sanitizedData.Name_BN,
    Rank: sanitizedData.Rank,
    Main_Unit: sanitizedData.Main_Unit,
    Unit: sanitizedData.Unit,
    Sub_Unit: sanitizedData.Sub_Unit,
    Mobile: sanitizedData.Mobile,
    Submitted_Data_JSON: JSON.stringify(sanitizedData),
    Temp_Photo_File_ID: tempPhotoId,
    Status: 'Pending',
    Requested_At: now,
    Reviewed_By: '',
    Reviewed_At: '',
    Admin_Remarks: ''
  });

  appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
    BP_Number: bp,
    Name_BN: sanitizedData.Name_BN,
    Password_Hash: hash,
    Password_Salt: salt,
    Role: 'member',
    Permissions_JSON: '[]',
    Status: 'Pending',
    Failed_Attempts: 0,
    Lock_Until: '',
    Trusted_Devices_JSON: '[]',
    Last_Login: '',
    Created_At: now,
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(bp, 'member', 'SIGNUP_SUBMITTED', bp, 'নতুন সদস্য নিবন্ধন আবেদন জমা (' + reqId + ')');
  return {
    success: true,
    requestId: reqId,
    message: 'নিবন্ধন আবেদন সফলভাবে জমা হয়েছে! সুপার এডমিনের অনুমোদনের পর ১০ ডিজিটের BP নম্বর দিয়ে লগইন করতে পারবেন।'
  };
}

function changeOwnPassword(token, oldPass, newPass) {
  const s = requireSession_(token);
  if (!newPass || String(newPass).length < 6) {
    return { success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' };
  }
  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const user = users.find(function (u) { return normalizeBp_(u.BP_Number) === s.bp; });
  if (!user) return { success: false, message: 'অ্যাকাউন্ট পাওয়া যায়নি।' };

  if (hashPassword_(oldPass, user.Password_Salt) !== user.Password_Hash) {
    return { success: false, message: 'বর্তমান পাসওয়ার্ড সঠিক নয়।' };
  }

  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(newPass, salt);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', user.BP_Number, {
    Password_Hash: hash,
    Password_Salt: salt,
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'PASSWORD_CHANGE', s.bp, 'নিজের পাসওয়ার্ড পরিবর্তন করেছেন');
  return { success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।' };
}

function requestPasswordResetCode(bpInput, mobileInput) {
  const bp = normalizeBp_(bpInput);
  const mob = normalizeMobile_(mobileInput);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m || normalizeMobile_(m.Mobile).slice(-4) !== mob.slice(-4) || mob.length < 4) {
    return { success: false, message: 'BP নম্বর বা মোবাইল নম্বর তথ্যের সাথে মেলেনি।' };
  }
  const email = m.Personal_Email;
  if (!email) {
    return { success: false, message: 'প্রোফাইলে ব্যক্তিগত ই-মেইল যুক্ত নেই। সুপার এডমিনের মাধ্যমে পাসওয়ার্ড রিসেট করুন।' };
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  CacheService.getScriptCache().put('PW_RESET_' + bp, otp, 600);
  MailApp.sendEmail({
    to: email,
    subject: APP_TITLE + ' — পাসওয়ার্ড রিসেট কোড',
    body: 'আপনার BP নম্বর (' + bp + ')-এর পাসওয়ার্ড রিসেট OTP কোড: ' + otp + ' (মেয়াদ ১০ মিনিট)।'
  });
  return { success: true, message: 'আপনার নিবন্ধিত ইমেইলে ৬ সংখ্যার OTP পাঠানো হয়েছে।' };
}

function confirmPasswordResetWithOtp(bpInput, otpCode, newPassword) {
  const bp = normalizeBp_(bpInput);
  const expected = CacheService.getScriptCache().get('PW_RESET_' + bp);
  if (!expected || String(expected) !== String(otpCode).trim()) {
    return { success: false, message: 'OTP কোড সঠিক নয় বা মেয়াদ শেষ হয়েছে।' };
  }
  if (!newPassword || String(newPassword).length < 6) {
    return { success: false, message: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' };
  }
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(newPassword, salt);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', bp, {
    Password_Hash: hash,
    Password_Salt: salt,
    Failed_Attempts: 0,
    Lock_Until: '',
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();
  CacheService.getScriptCache().remove('PW_RESET_' + bp);
  logActivity_(bp, 'member', 'PASSWORD_RESET_OTP', bp, 'OTP-এর মাধ্যমে পাসওয়ার্ড রিসেট করেছেন');
  return { success: true, message: 'পাসওয়ার্ড সফলভাবে রিসেট হয়েছে। এখন লগইন করুন।' };
}

function listUsersAccess(token) {
  requireRole_(token, ['super_admin']);
  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  return {
    success: true,
    allPermissions: ALL_ADMIN_PERMISSIONS,
    users: users.map(function (u) {
      return {
        bpNumber: normalizeBp_(u.BP_Number),
        nameBn: u.Name_BN,
        role: u.Role,
        permissions: safeJsonParse_(u.Permissions_JSON, []),
        status: u.Status,
        isLocked: u.Lock_Until ? Number(u.Lock_Until) > Date.now() : false,
        lastLogin: u.Last_Login,
        devices: safeJsonParse_(u.Trusted_Devices_JSON, [])
      };
    })
  };
}

function updateUserRoleAndPermissions(token, targetBpInput, newRole, permissionsArr, newStatus) {
  const s = requireRole_(token, ['super_admin']);
  const targetBp = normalizeBp_(targetBpInput);
  if (['member', 'admin', 'super_admin'].indexOf(newRole) === -1) {
    return { success: false, message: 'অবৈধ রোল।' };
  }
  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  const target = users.find(function (u) { return normalizeBp_(u.BP_Number) === targetBp; });
  if (!target) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };

  const activeSupers = users.filter(function (u) { return u.Role === 'super_admin' && u.Status === 'Active'; });
  const isTargetLastSuper = target.Role === 'super_admin' && target.Status === 'Active' && activeSupers.length <= 1;
  if (isTargetLastSuper && (newRole !== 'super_admin' || newStatus !== 'Active')) {
    return { success: false, message: 'সিস্টেমে অন্তত ১ জন সক্রিয় সুপার এডমিন থাকা বাধ্যতামূলক!' };
  }

  const cleanPerms = newRole === 'super_admin'
    ? ['ALL']
    : (newRole === 'admin' ? (permissionsArr || []).filter(function (p) { return ALL_ADMIN_PERMISSIONS.indexOf(p) !== -1; }) : []);

  const updatedStatus = newStatus || target.Status;
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', target.BP_Number, {
    Role: newRole,
    Permissions_JSON: JSON.stringify(cleanPerms),
    Status: updatedStatus,
    Updated_At: nowIso_()
  });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ROLE_PERMISSION_UPDATE', targetBp, 'রোল: ' + newRole + ', স্ট্যাটাস: ' + updatedStatus);
  return { success: true, message: 'ইউজারের রোল ও অনুমতি আপডেট হয়েছে।' };
}

function adminResetUserPassword(token, targetBpInput, tempPassword) {
  const s = requireRole_(token, ['super_admin']);
  const targetBp = normalizeBp_(targetBpInput);
  if (!tempPassword || String(tempPassword).length < 6) {
    return { success: false, message: 'অস্থায়ী পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।' };
  }
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const hash = hashPassword_(tempPassword, salt);
  const ok = updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', targetBp, {
    Password_Hash: hash,
    Password_Salt: salt,
    Failed_Attempts: 0,
    Lock_Until: '',
    Updated_At: nowIso_()
  });
  if (!ok) return { success: false, message: 'ইউজার পাওয়া যায়নি।' };
  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'ADMIN_PASSWORD_RESET', targetBp, 'সুপার এডমিন পাসওয়ার্ড রিসেট ও লক মুক্ত করেছেন');
  return { success: true, message: 'পাসওয়ার্ড রিসেট এবং লক মুক্ত করা হয়েছে।' };
}
`;

const MEMBER_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: member_service.gs
 * Member Directory, Permanent Union Statistics (Dumki 5 Unions),
 * Retired Members Directory, Rank-Gender Matrix & Tenure Filtering
 * ═══════════════════════════════════════════════════════════════════════
 */

const PUBLIC_VIEW_FIELDS = [
  'BP_Number', 'Name_BN', 'Name_EN', 'Rank', 'Designation', 'Brush_No',
  'Main_Unit', 'Unit', 'Sub_Unit', 'Attached_Unit',
  'Mobile', 'Official_Mobile', 'Blood_Group', 'Gender',
  'Recruitment_Date', 'Joining_Rank', 'Unit_Join_Date', 'Promotion_Date',
  'Home_District', 'Duty_Comment',
  'Present_Division', 'Present_District', 'Present_Thana', 'Present_Union', 'Present_Village', 'Present_Ward', 'Present_PostOffice', 'Present_PostCode',
  'Perm_Division', 'Perm_District', 'Perm_Thana', 'Perm_Union', 'Perm_Village', 'Perm_Ward', 'Perm_PostOffice', 'Perm_PostCode',
  'Education_JSON', 'Training_JSON', 'Experience_JSON',
  'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Account_Status'
];

const SENSITIVE_FIELDS = [
  'NID_No', 'DOB', 'Height', 'Weight', 'Identification_Mark', 'Ethnic_Minority', 'Religion',
  'BCS_Batch', 'Retirement_Date',
  'Father_Name', 'Mother_Name', 'Marital_Status', 'Spouse_Name', 'Spouse_District',
  'Emergency_Contact', 'Personal_Email', 'Family_JSON', 'Signature_File_ID'
];

function canViewSensitiveOf_(session, targetBp) {
  if (!session) return false;
  if (normalizeBp_(session.bp) === normalizeBp_(targetBp)) return true;
  if (session.role === 'super_admin') return true;
  return hasPermission_(session, 'VIEW_SENSITIVE_FIELDS');
}

function sanitizeMemberForViewer_(row, session) {
  const out = {};
  PUBLIC_VIEW_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
  out.BP_Number = normalizeBp_(out.BP_Number);
  out.Mobile = normalizeMobile_(out.Mobile);
  out.Official_Mobile = normalizeMobile_(out.Official_Mobile);
  out.Perm_District = DEFAULT_DISTRICT;
  out.Perm_Thana = DEFAULT_THANA;
  out.Perm_Union = normalizeDumkiUnion_(out.Perm_Union);
  out.Has_Photo = Boolean(row.Photo_File_ID);

  const totalDur = calcDurationObj_(row.Recruitment_Date, '');
  const unitDur = calcDurationObj_(row.Unit_Join_Date, '');
  out.Total_Service_Text = totalDur.text;
  out.Total_Service_Years = totalDur.years;
  out.Total_Service_Months = totalDur.totalMonths;
  out.Unit_Service_Text = unitDur.text;
  out.Unit_Service_Years = unitDur.years;
  out.Unit_Service_Months = unitDur.months;
  out.Unit_Service_Days = unitDur.days;
  out.Unit_Service_Months_Total = unitDur.totalMonths;

  if (row.Retired_Date) {
    out.Retired_Date = row.Retired_Date;
    out.Retired_Order_No = row.Retired_Order_No || '';
    out.Retired_Remarks = row.Retired_Remarks || '';
  }

  if (canViewSensitiveOf_(session, row.BP_Number)) {
    SENSITIVE_FIELDS.forEach(function (k) { out[k] = row[k] || ''; });
    out.Emergency_Contact = normalizeMobile_(out.Emergency_Contact);
    if (out.DOB) {
      out.Retirement_Date = calcRetirementDate_(out.DOB);
    }
    out.Sensitive_Visible = true;
  } else {
    out.Sensitive_Visible = false;
  }
  return out;
}

function filterMemberList_(list, f) {
  const q = normKey_(f.search || '');
  const permQ = normKey_(f.permQuery || '');
  const targetPermUnion = f.permUnion ? normalizeDumkiUnion_(f.permUnion) : '';
  const rankIndex = {};
  POLICE_RANKS.forEach(function (rk, idx) { rankIndex[rk] = idx; });

  const svNum = f.serviceValue !== undefined && f.serviceValue !== '' ? Number(f.serviceValue) : null;
  const svThresholdMonths = svNum !== null && !isNaN(svNum)
    ? (f.serviceUnit === 'years' ? svNum * 12 : svNum)
    : null;

  const filtered = list.filter(function (m) {
    const cleanUnion = normalizeDumkiUnion_(m.Perm_Union || '');
    if (f.status && m.Account_Status !== f.status) return false;
    if (f.rank && m.Rank !== f.rank) return false;
    if (f.mainUnit && m.Main_Unit !== f.mainUnit) return false;
    if (f.unit && m.Unit !== f.unit) return false;
    if (f.subUnit && normKey_(m.Sub_Unit).indexOf(normKey_(f.subUnit)) === -1) return false;
    if (f.bloodGroup && m.Blood_Group !== f.bloodGroup) return false;
    if (f.gender && m.Gender !== f.gender) return false;
    if (targetPermUnion && (cleanUnion || 'অনির্ধারিত') !== targetPermUnion) return false;
    if (f.district && m.Present_District !== f.district && m.Perm_District !== f.district) return false;
    if (f.thana && m.Present_Thana !== f.thana && m.Perm_Thana !== f.thana) return false;

    if (permQ) {
      const pHay = [DEFAULT_DISTRICT, DEFAULT_THANA, cleanUnion, m.Perm_Union, m.Perm_Village, m.Home_District].join(' ').toLowerCase();
      if (pHay.indexOf(permQ) === -1) return false;
    }

    if (svThresholdMonths !== null && f.serviceOp) {
      const unitDur = calcDurationObj_(m.Unit_Join_Date, '');
      if (!m.Unit_Join_Date) return false;
      if (f.serviceOp === 'gte' && unitDur.totalMonths < svThresholdMonths) return false;
      if (f.serviceOp === 'lte' && unitDur.totalMonths > svThresholdMonths) return false;
    }

    if (q) {
      const hay = [
        normalizeBp_(m.BP_Number), m.BP_Number, m.Name_BN, m.Name_EN, m.Rank, m.Brush_No, m.Mobile,
        m.Main_Unit, m.Unit, m.Sub_Unit, m.Present_District, m.Present_Thana,
        DEFAULT_DISTRICT, DEFAULT_THANA, cleanUnion, m.Blood_Group
      ].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });

  filtered.sort(function (a, b) {
    const ra = rankIndex[a.Rank] !== undefined ? rankIndex[a.Rank] : 999;
    const rb = rankIndex[b.Rank] !== undefined ? rankIndex[b.Rank] : 999;
    if (ra !== rb) return ra - rb;
    return String(a.Name_BN || '').localeCompare(String(b.Name_BN || ''), 'bn');
  });

  return filtered;
}

/**
 * ড্যাশবোর্ড পরিসংখ্যান — স্থায়ী ঠিকানার ইউনিয়নভিত্তিক পরিসংখ্যান (byPermUnion) সহ
 */
function computeDashboardSummaryObj_() {
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const pendings = sheetToObjectsCached_(SHEETS.PENDING_REG);
  const changes = sheetToObjectsCached_(SHEETS.CHANGE_REQ);
  const trash = sheetToObjectsCached_(SHEETS.TRASH);

  const byRank = {};
  const byRankGender = {};
  POLICE_RANKS.forEach(function (rk) {
    byRankGender[rk] = { rank: rk, total: 0, male: 0, female: 0 };
  });

  const byMainUnit = {};
  const byUnit = {};
  const bySubUnit = {};
  const byPermUnion = {};
  DUMKI_UNIONS.forEach(function (u) { byPermUnion[u] = 0; });

  const byBloodGroup = {};
  let male = 0, female = 0, activeCount = 0, recentCount = 0, upcomingRetireCount = 0;

  const thirtyDaysAgo = Date.now() - 30 * 86400000;
  const oneYearLater = Date.now() + 365 * 86400000;

  members.forEach(function (m) {
    if (m.Account_Status === 'চাকুরীরত' || m.Account_Status === 'Active') activeCount++;
    const isFemale = m.Gender === 'মহিলা' || m.Gender === 'নারী';
    if (isFemale) female++; else male++;

    const r = m.Rank || 'অনির্ধারিত';
    byRank[r] = (byRank[r] || 0) + 1;
    if (!byRankGender[r]) byRankGender[r] = { rank: r, total: 0, male: 0, female: 0 };
    byRankGender[r].total += 1;
    if (isFemale) byRankGender[r].female += 1; else byRankGender[r].male += 1;

    const mu = m.Main_Unit || 'অনির্ধারিত';
    byMainUnit[mu] = (byMainUnit[mu] || 0) + 1;

    const u = m.Unit || 'অনির্ধারিত';
    byUnit[u] = (byUnit[u] || 0) + 1;

    const su = m.Sub_Unit || 'মূল ইউনিট';
    bySubUnit[su] = (bySubUnit[su] || 0) + 1;

    // স্থায়ী ঠিকানার ইউনিয়ন ভিত্তিক গণনা
    const permU = normalizeDumkiUnion_(m.Perm_Union || '') || 'অনির্ধারিত';
    byPermUnion[permU] = (byPermUnion[permU] || 0) + 1;

    if (m.Blood_Group) {
      byBloodGroup[m.Blood_Group] = (byBloodGroup[m.Blood_Group] || 0) + 1;
    }

    const retStr = m.DOB ? calcRetirementDate_(m.DOB) : m.Retirement_Date;
    if (retStr) {
      const rDate = parseFlexDate_(retStr);
      if (rDate && rDate.getTime() <= oneYearLater) upcomingRetireCount++;
    }

    if (m.Created_At) {
      const ts = new Date(String(m.Created_At).replace(' ', 'T')).getTime();
      if (!isNaN(ts) && ts >= thirtyDaysAgo) recentCount++;
    }
  });

  const rankTable = Object.keys(byRankGender).map(function (k) { return byRankGender[k]; })
    .filter(function (row) { return row.total > 0; });

  const pendingRegCount = pendings.filter(function (p) { return p.Status === 'Pending'; }).length;
  const pendingChangeCount = changes.filter(function (c) { return c.Status === 'Pending'; }).length;

  return {
    totalMembers: members.length,
    approvedActive: activeCount,
    maleCount: male,
    femaleCount: female,
    unitCount: Object.keys(byUnit).length,
    retiredCount: retired.length,
    upcomingRetireCount: upcomingRetireCount,
    trashCount: trash.length,
    pendingRegistrations: pendingRegCount,
    pendingChangeRequests: pendingChangeCount,
    newlyRegistered30d: recentCount,
    byRank: byRank,
    rankTable: rankTable,
    byMainUnit: byMainUnit,
    byUnit: byUnit,
    bySubUnit: bySubUnit,
    byPermUnion: byPermUnion,
    byBloodGroup: byBloodGroup
  };
}

function getPublicDashboardSummary_() {
  const ver = getCacheVersion_();
  const cKey = 'PUB_SUM_V' + ver;
  const cached = _MEM_SHEET_CACHE[cKey] || cacheGetJson_(cKey);
  if (cached) return cached;
  const summary = computeDashboardSummaryObj_();
  _MEM_SHEET_CACHE[cKey] = summary;
  cachePutJson_(cKey, summary, 600);
  return summary;
}

function getDashboardStats(token) {
  const s = requireSession_(token);
  const ver = getCacheVersion_();
  const cKey = 'DASH_V' + ver + '_' + s.role;
  const cached = _MEM_SHEET_CACHE[cKey] || cacheGetJson_(cKey);
  if (cached) return cached;

  const out = {
    success: true,
    viewerRole: s.role,
    summary: getPublicDashboardSummary_()
  };
  _MEM_SHEET_CACHE[cKey] = out;
  cachePutJson_(cKey, out, 600);
  return out;
}

function listMembersDirectory(token, filters) {
  const s = requireSession_(token);
  const f = filters || {};
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const filtered = filterMemberList_(members, f);

  return {
    success: true,
    total: filtered.length,
    members: filtered.map(function (m) { return sanitizeMemberForViewer_(m, s); })
  };
}

function listRetiredMembers(token, filters) {
  const s = requireSession_(token);
  const f = filters || {};
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const filtered = filterMemberList_(retired, f);
  return {
    success: true,
    total: filtered.length,
    members: filtered.map(function (m) { return sanitizeMemberForViewer_(m, s); })
  };
}

function getMemberDetail(token, targetBpInput) {
  const s = requireSession_(token);
  const bp = normalizeBp_(targetBpInput || s.bp);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  let m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  let isRetired = false;
  if (!m) {
    const retired = sheetToObjectsCached_(SHEETS.RETIRED);
    m = retired.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
    isRetired = Boolean(m);
  }
  if (!m) return { success: false, message: 'সদস্যের তথ্য পাওয়া যায়নি।' };

  const data = sanitizeMemberForViewer_(m, s);
  data.Is_Retired = isRetired;
  data.Photo_DataUrl = m.Photo_File_ID ? readDriveDataUrlCached_(m.Photo_File_ID) : '';
  if (data.Sensitive_Visible && m.Signature_File_ID) {
    data.Signature_DataUrl = readDriveDataUrlCached_(m.Signature_File_ID);
  }

  const postings = sheetToObjectsCached_(SHEETS.POSTING_HISTORY).filter(function (p) {
    return normalizeBp_(p.BP_Number) === bp;
  }).map(function (p) {
    const dur = calcDurationObj_(p.Effective_Date, p.Leave_Date || '');
    return Object.assign({}, p, { Duration_Text: dur.text });
  });

  const pendingChanges = (normalizeBp_(s.bp) === bp || s.role === 'super_admin' || hasPermission_(s, 'APPROVE_CHANGES'))
    ? sheetToObjectsCached_(SHEETS.CHANGE_REQ).filter(function (c) {
        return normalizeBp_(c.BP_Number) === bp && c.Status === 'Pending';
      })
    : [];

  return {
    success: true,
    member: data,
    postingHistory: postings,
    pendingChanges: pendingChanges
  };
}

function listTrashMembers(token) {
  requireRole_(token, ['super_admin', 'admin']);
  const rows = sheetToObjectsCached_(SHEETS.TRASH);
  return { success: true, members: rows.slice().reverse() };
}
`;

const APPROVAL_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: approval_service.gs
 * Admin Direct Add / Edit / Delete / Restore / Retire & Restore,
 * Member Profile Edit / Workplace Change / Delete Request (Super Admin Approval),
 * Pending Registration Approval & Strict 10-Digit BP Validation
 * ═══════════════════════════════════════════════════════════════════════
 */

function sanitizePayloadFields_(rawObj) {
  const out = {};
  MEMBER_HEADERS.forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(rawObj || {}, k)) {
      out[k] = typeof rawObj[k] === 'object' ? JSON.stringify(rawObj[k]) : normText_(rawObj[k]);
    }
  });
  return out;
}

function adminCreateMember(token, formData) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bpCheck = validateTenDigitBp_(formData.BP_Number || formData.bpNumber);
  if (!bpCheck.valid) {
    return { success: false, message: bpCheck.message };
  }
  const bp = bpCheck.bp;
  const nameBn = normText_(formData.Name_BN || formData.nameBn);
  const rank = normText_(formData.Rank || formData.rank);
  const mobile = normalizeMobile_(formData.Mobile || formData.mobile);

  if (!nameBn || !rank || !mobile) {
    return { success: false, message: 'নাম (বাংলা), পদবী ও মোবাইল নম্বর বাধ্যতামূলক।' };
  }

  const existing = sheetToObjectsCached_(SHEETS.MEMBERS);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const inTrash = sheetToObjectsCached_(SHEETS.TRASH);
  if (existing.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই ১০ ডিজিটের বিপি নং (' + bp + ') ইতোমধ্যে মূল ডাটাবেজে রয়েছে!' };
  }
  if (retired.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই বিপি নং অবসরপ্রাপ্ত সদস্য তালিকায় রয়েছে।' };
  }
  if (inTrash.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'এই বিপি নং ট্র্যাশ শিটে রয়েছে। ট্র্যাশ থেকে পুনরুদ্ধার করুন।' };
  }

  let photoId = '';
  if (formData.photoBase64) {
    photoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp, formData.photoBase64, formData.photoMime || 'image/jpeg');
  }

  const now = nowIso_();
  const rowObj = sanitizePayloadFields_(formData);
  rowObj.BP_Number = bp;
  rowObj.Name_BN = nameBn;
  rowObj.Rank = rank;
  rowObj.Mobile = mobile;
  rowObj.Official_Mobile = normalizeMobile_(formData.Official_Mobile || '');
  rowObj.Emergency_Contact = normalizeMobile_(formData.Emergency_Contact || '');
  rowObj.Main_Unit = normText_(formData.Main_Unit || 'জেলা পুলিশ, পটুয়াখালী');
  rowObj.Unit = normText_(formData.Unit || 'দুমকি থানা');
  rowObj.Present_Division = normText_(formData.Present_Division || DEFAULT_DIVISION);
  rowObj.Present_District = normText_(formData.Present_District || DEFAULT_DISTRICT);
  rowObj.Present_Thana = normText_(formData.Present_Thana || DEFAULT_THANA);
  rowObj.Perm_Division = DEFAULT_DIVISION;
  rowObj.Perm_District = DEFAULT_DISTRICT;
  rowObj.Perm_Thana = DEFAULT_THANA;
  rowObj.Perm_Union = normalizeDumkiUnion_(formData.Perm_Union || '');
  if (rowObj.DOB) {
    rowObj.Retirement_Date = calcRetirementDate_(rowObj.DOB);
  }
  rowObj.Photo_File_ID = photoId;
  rowObj.Photo_Uploaded_By_Member = 'FALSE';
  rowObj.Account_Status = normText_(formData.Account_Status || 'চাকুরীরত');
  rowObj.Approved_By = s.bp;
  rowObj.Approved_At = now;
  rowObj.Created_At = now;
  rowObj.Updated_At = now;

  if (rowObj.Account_Status === 'অবসরপ্রাপ্ত') {
    const retObj = Object.assign({}, rowObj, {
      Retired_Date: rowObj.Retirement_Date || now.slice(0, 10),
      Retired_Order_No: 'অ্যাডমিন সরাসরি এন্ট্রি',
      Retired_Remarks: normText_(formData.Duty_Comment || 'অবসরপ্রাপ্ত এন্ট্রি'),
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
  } else {
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, rowObj);
  }

  const users = sheetToObjectsCached_(SHEETS.USER_ACCESS);
  if (!users.some(function (u) { return normalizeBp_(u.BP_Number) === bp; })) {
    const initialPw = String(formData.initialPassword || '123456');
    const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    appendObjectRow_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, {
      BP_Number: bp,
      Name_BN: nameBn,
      Password_Hash: hashPassword_(initialPw, salt),
      Password_Salt: salt,
      Role: 'member',
      Permissions_JSON: '[]',
      Status: 'Active',
      Failed_Attempts: 0,
      Lock_Until: '',
      Trusted_Devices_JSON: '[]',
      Last_Login: '',
      Created_At: now,
      Updated_At: now
    });
  }

  saveAddressIfNew_({
    division: rowObj.Present_Division, district: rowObj.Present_District,
    thana: rowObj.Present_Thana, union: rowObj.Present_Union,
    village: rowObj.Present_Village, ward: rowObj.Present_Ward
  });

  appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
    History_ID: 'POST-' + Date.now(),
    BP_Number: bp,
    From_Main_Unit: '',
    From_Unit: '',
    From_Sub_Unit: '',
    To_Main_Unit: rowObj.Main_Unit,
    To_Unit: rowObj.Unit,
    To_Sub_Unit: rowObj.Sub_Unit || '',
    Posting_Rank: rank,
    Order_No: 'অ্যাডমিন সরাসরি এন্ট্রি',
    Effective_Date: rowObj.Unit_Join_Date || now.slice(0, 10),
    Leave_Date: '',
    Approved_By: s.bp,
    Recorded_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'ADMIN_ADD_MEMBER', bp, nameBn + ' (' + rank + ' • ' + rowObj.Account_Status + ')');
  return {
    success: true,
    message: rowObj.Account_Status === 'অবসরপ্রাপ্ত'
      ? 'সদস্য (' + bp + ') অবসরপ্রাপ্ত তালিকায় সরাসরি যুক্ত করা হয়েছে।'
      : 'নতুন সদস্য (' + bp + ') সফলভাবে যোগ করা হয়েছে।'
  };
}

function adminDeleteMember(token, targetBpInput, reason) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  if (bp === normalizeBp_(s.bp)) {
    return { success: false, message: 'নিজের সক্রিয় অ্যাকাউন্ট সরাসরি ডিলিট করা যাবে না।' };
  }
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const trashObj = Object.assign({}, m, {
    Deleted_By: s.bp,
    Deleted_At: nowIso_(),
    Delete_Reason: normText_(reason || 'অ্যাডমিন ডিলিট')
  });
  appendObjectRow_(SHEETS.TRASH, TRASH_HEADERS, trashObj);
  deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', m.BP_Number);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', m.BP_Number, { Status: 'Suspended', Updated_At: nowIso_() });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_DELETE_MEMBER', bp, 'সদস্যকে ট্র্যাশে পাঠানো হয়েছে: ' + (reason || ''));
  return { success: true, message: 'সদস্যকে (' + bp + ') ট্র্যাশে পাঠানো হয়েছে।' };
}

function adminRestoreMember(token, targetBpInput) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  const trash = sheetToObjectsCached_(SHEETS.TRASH);
  const m = trash.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'ট্র্যাশে সদস্য পাওয়া যায়নি।' };

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  if (members.some(function (x) { return normalizeBp_(x.BP_Number) === bp; })) {
    return { success: false, message: 'এই বিপি নং মূল ডাটাবেজে ইতোমধ্যে রয়েছে।' };
  }

  m.Updated_At = nowIso_();
  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, m);
  deleteRowByKey_(SHEETS.TRASH, TRASH_HEADERS, 'BP_Number', m.BP_Number);
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', m.BP_Number, { Status: 'Active', Updated_At: nowIso_() });
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RESTORE_MEMBER', bp, 'ট্র্যাশ থেকে পুনরুদ্ধার');
  return { success: true, message: 'সদস্যকে (' + bp + ') মূল ডাটাবেজে ফিরিয়ে আনা হয়েছে।' };
}

function adminRetireMember(token, targetBpInput, retiredDate, orderNo, remarks) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  if (bp === normalizeBp_(s.bp)) {
    return { success: false, message: 'নিজের সক্রিয় অ্যাকাউন্ট সরাসরি অবসরে পাঠানো যাবে না।' };
  }
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'সক্রিয় সদস্য তালিকায় পাওয়া যায়নি।' };

  const now = nowIso_();
  const retDate = normText_(retiredDate || m.Retirement_Date || (m.DOB ? calcRetirementDate_(m.DOB) : now.slice(0, 10)));
  const retObj = Object.assign({}, m, {
    Account_Status: 'অবসরপ্রাপ্ত',
    Retirement_Date: retDate,
    Retired_Date: retDate,
    Retired_Order_No: normText_(orderNo || ''),
    Retired_Remarks: normText_(remarks || 'স্বাভাবিক অবসর'),
    Retired_By: s.bp,
    Recorded_At: now,
    Updated_At: now
  });

  appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
  deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', m.BP_Number);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RETIRE_MEMBER', bp, 'অবসরপ্রাপ্ত তালিকায় স্থানান্তর (' + retDate + ')');
  return { success: true, message: 'সদস্যকে (' + bp + ') অবসরপ্রাপ্ত পুলিশ সদস্য তালিকায় স্থানান্তর করা হয়েছে।' };
}

function adminRestoreRetiredMember(token, targetBpInput) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  const retired = sheetToObjectsCached_(SHEETS.RETIRED);
  const m = retired.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) return { success: false, message: 'অবসরপ্রাপ্ত তালিকায় সদস্য পাওয়া যায়নি।' };

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  if (members.some(function (x) { return normalizeBp_(x.BP_Number) === bp; })) {
    return { success: false, message: 'এই বিপি নং মূল ডাটাবেজে ইতোমধ্যে রয়েছে।' };
  }

  m.Account_Status = 'চাকুরীরত';
  m.Updated_At = nowIso_();
  appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, m);
  deleteRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', m.BP_Number);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'ADMIN_RESTORE_RETIRED', bp, 'অবসর তালিকা থেকে সক্রিয় তালিকায় পুনরুদ্ধার');
  return { success: true, message: 'সদস্যকে (' + bp + ') সক্রিয় ডাটাবেজে ফিরিয়ে আনা হয়েছে।' };
}

/**
 * একক কল — অপেক্ষমাণ নিবন্ধন ও পরিবর্তন আবেদন একসাথে দ্রুত লোড করে
 */
function getApprovalsBundle(token) {
  const s = requireSession_(token);
  const canReg = hasPermission_(s, 'APPROVE_REGISTRATIONS');
  const canChg = hasPermission_(s, 'APPROVE_CHANGES');
  if (!canReg && !canChg) throw new Error('অনুমোদনের অনুমতি নেই।');

  const regList = canReg ? listPendingRegistrations(token).requests : [];
  const chgList = canChg ? listChangeRequests(token, 'Pending').requests : [];
  return { success: true, registrations: regList, changes: chgList };
}

function listPendingRegistrations(token) {
  requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjectsCached_(SHEETS.PENDING_REG);
  return {
    success: true,
    requests: rows.map(function (r) {
      return {
        requestId: r.Request_ID,
        bpNumber: normalizeBp_(r.BP_Number),
        nameBn: r.Name_BN,
        rank: r.Rank,
        mainUnit: r.Main_Unit,
        unit: r.Unit,
        subUnit: r.Sub_Unit,
        mobile: r.Mobile,
        submittedData: safeJsonParse_(r.Submitted_Data_JSON, {}),
        tempPhotoFileId: r.Temp_Photo_File_ID,
        status: r.Status,
        requestedAt: r.Requested_At,
        reviewedBy: r.Reviewed_By,
        reviewedAt: r.Reviewed_At,
        adminRemarks: r.Admin_Remarks
      };
    })
  };
}

function approvePendingRegistration(token, requestId, editedData, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjectsCached_(SHEETS.PENDING_REG);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ আবেদন পাওয়া যায়নি বা ইতোমধ্যে সিদ্ধান্ত নেওয়া হয়েছে।' };
  }

  const baseData = safeJsonParse_(req.Submitted_Data_JSON, {});
  const merged = Object.assign({}, baseData, editedData || {});
  const bp = normalizeBp_(merged.BP_Number || req.BP_Number);

  const existingMembers = sheetToObjectsCached_(SHEETS.MEMBERS);
  if (existingMembers.some(function (m) { return normalizeBp_(m.BP_Number) === bp; })) {
    return { success: false, message: 'ডুপ্লিকেট বিপি নং (' + bp + ') ইতোমধ্যে মূল ডাটাবেজে রয়েছে!' };
  }

  let finalPhotoId = '';
  let photoByMember = 'FALSE';
  if (req.Temp_Photo_File_ID) {
    finalPhotoId = renameOrKeepDrivePhoto_(req.Temp_Photo_File_ID, bp + '.jpg');
    photoByMember = 'TRUE';
  }

  const now = nowIso_();
  merged.BP_Number = bp;
  merged.Mobile = normalizeMobile_(merged.Mobile || '');
  merged.Official_Mobile = normalizeMobile_(merged.Official_Mobile || '');
  merged.Emergency_Contact = normalizeMobile_(merged.Emergency_Contact || '');
  merged.Perm_Division = DEFAULT_DIVISION;
  merged.Perm_District = DEFAULT_DISTRICT;
  merged.Perm_Thana = DEFAULT_THANA;
  merged.Perm_Union = normalizeDumkiUnion_(merged.Perm_Union || '');
  if (merged.DOB) merged.Retirement_Date = calcRetirementDate_(merged.DOB);
  merged.Photo_File_ID = finalPhotoId;
  merged.Photo_Uploaded_By_Member = photoByMember;
  merged.Signature_File_ID = '';
  merged.Account_Status = merged.Account_Status || 'চাকুরীরত';
  merged.Approved_By = s.bp;
  merged.Approved_At = now;
  merged.Created_At = req.Requested_At || now;
  merged.Updated_At = now;

  if (merged.Account_Status === 'অবসরপ্রাপ্ত') {
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, Object.assign({}, merged, {
      Retired_Date: merged.Retirement_Date || now.slice(0, 10),
      Retired_Order_No: 'নিবন্ধন অনুমোদন',
      Retired_Remarks: 'অবসরপ্রাপ্ত হিসেবে নিবন্ধন',
      Retired_By: s.bp,
      Recorded_At: now
    }));
  } else {
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, merged);
  }

  saveAddressIfNew_({
    division: merged.Present_Division, district: merged.Present_District,
    thana: merged.Present_Thana, union: merged.Present_Union,
    village: merged.Present_Village, ward: merged.Present_Ward,
    postOffice: merged.Present_PostOffice, postCode: merged.Present_PostCode
  });

  appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
    History_ID: 'POST-' + Date.now(),
    BP_Number: bp,
    From_Main_Unit: '',
    From_Unit: '',
    From_Sub_Unit: '',
    To_Main_Unit: merged.Main_Unit || '',
    To_Unit: merged.Unit || '',
    To_Sub_Unit: merged.Sub_Unit || '',
    Posting_Rank: merged.Rank || '',
    Order_No: 'প্রাথমিক নিবন্ধন',
    Effective_Date: merged.Unit_Join_Date || now.slice(0, 10),
    Leave_Date: '',
    Approved_By: s.bp,
    Recorded_At: now
  });

  updateRowByKey_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, 'Request_ID', requestId, {
    Status: 'Approved',
    Reviewed_By: s.bp,
    Reviewed_At: now,
    Admin_Remarks: normText_(remarks || 'অনুমোদিত')
  });

  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', req.BP_Number, {
    BP_Number: bp,
    Name_BN: merged.Name_BN,
    Status: 'Active',
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'APPROVE_REGISTRATION', bp, 'নিবন্ধন অনুমোদন (' + requestId + ')');
  return { success: true, message: 'সদস্য (' + bp + ') সফলভাবে অনুমোদিত ও মূল ডাটাবেজে যুক্ত হয়েছেন।' };
}

function rejectPendingRegistration(token, requestId, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const rows = sheetToObjectsCached_(SHEETS.PENDING_REG);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ আবেদন পাওয়া যায়নি।' };
  }

  const now = nowIso_();
  updateRowByKey_(SHEETS.PENDING_REG, PENDING_REG_HEADERS, 'Request_ID', requestId, {
    Status: 'Rejected',
    Reviewed_By: s.bp,
    Reviewed_At: now,
    Admin_Remarks: normText_(remarks || 'বাতিল করা হয়েছে')
  });
  updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', req.BP_Number, {
    Status: 'Rejected',
    Updated_At: now
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'REJECT_REGISTRATION', req.BP_Number, 'নিবন্ধন বাতিল: ' + normText_(remarks || ''));
  return { success: true, message: 'আবেদনটি বাতিল করা হয়েছে।' };
}

/**
 * মার্ক করা একাধিক অপেক্ষমাণ নিবন্ধন একসাথে অনুমোদন
 */
function bulkApprovePendingRegistrations(token, requestIds, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const ids = Array.isArray(requestIds) ? requestIds.filter(Boolean) : [];
  if (!ids.length) {
    return { success: false, message: 'অনুমোদনের জন্য কমপক্ষে একটি আবেদন মার্ক করুন।' };
  }
  let approvedCount = 0;
  const failed = [];
  ids.forEach(function (reqId) {
    try {
      const res = approvePendingRegistration(token, reqId, {}, remarks || 'বাল্ক অনুমোদিত');
      if (res && res.success) approvedCount++;
      else failed.push((res && res.message) || reqId);
    } catch (e) {
      failed.push((e && e.message) || reqId);
    }
  });
  logActivity_(s.bp, s.role, 'BULK_APPROVE_REG', '', 'মোট অনুমোদন: ' + approvedCount + ' জন');
  return {
    success: approvedCount > 0,
    approvedCount: approvedCount,
    failedCount: failed.length,
    message: approvedCount > 0
      ? toBanglaNumber_(approvedCount) + 'টি অপেক্ষমাণ নিবন্ধন সফলভাবে অনুমোদিত হয়েছে' + (failed.length ? ' (' + toBanglaNumber_(failed.length) + 'টি ব্যর্থ: ' + failed[0] + ')' : '।')
      : 'কোনো আবেদন অনুমোদন করা যায়নি: ' + (failed[0] || '')
  };
}

function bulkRejectPendingRegistrations(token, requestIds, remarks) {
  const s = requirePermission_(token, 'APPROVE_REGISTRATIONS');
  const ids = Array.isArray(requestIds) ? requestIds.filter(Boolean) : [];
  if (!ids.length) {
    return { success: false, message: 'বাতিলের জন্য কমপক্ষে একটি আবেদন মার্ক করুন।' };
  }
  let rejectedCount = 0;
  ids.forEach(function (reqId) {
    try {
      const res = rejectPendingRegistration(token, reqId, remarks || 'বাল্ক বাতিল');
      if (res && res.success) rejectedCount++;
    } catch (e) {}
  });
  logActivity_(s.bp, s.role, 'BULK_REJECT_REG', '', 'মোট বাতিল: ' + rejectedCount + ' জন');
  return {
    success: rejectedCount > 0,
    rejectedCount: rejectedCount,
    message: toBanglaNumber_(rejectedCount) + 'টি নিবন্ধন আবেদন বাতিল করা হয়েছে।'
  };
}

function submitMemberChangeRequest(token, requestType, proposedAfter, reason) {
  const s = requireSession_(token);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const current = members.find(function (m) { return normalizeBp_(m.BP_Number) === s.bp; });
  if (!current) return { success: false, message: 'সদস্যের তথ্য পাওয়া যায়নি।' };

  const reqId = 'CHG-' + Date.now();

  if (requestType === 'Delete_Request') {
    const deleteFields = (proposedAfter && proposedAfter._deleteFields) || [];
    const summaryTitle = current.Name_BN + ' — তথ্য/প্রোফাইল ডিলিট আবেদন';
    appendObjectRow_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, {
      Request_ID: reqId,
      BP_Number: s.bp,
      Request_Type: 'Delete_Request',
      Summary_Title: summaryTitle,
      Before_JSON: JSON.stringify({ target: deleteFields.length ? deleteFields.join(', ') : 'সম্পূর্ণ সদস্য প্রোফাইল' }),
      After_JSON: JSON.stringify({ deleteAll: deleteFields.length === 0, deleteFields: deleteFields }),
      Reason: normText_(reason || 'সদস্য কর্তৃক ডিলিট অনুরোধ'),
      Status: 'Pending',
      Requested_At: nowIso_(),
      Approved_By: '',
      Approved_At: '',
      Admin_Remarks: ''
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'DELETE_REQUEST_SUBMITTED', s.bp, summaryTitle + ' (' + reqId + ')');
    return { success: true, requestId: reqId, message: 'ডিলিট আবেদন জমা হয়েছে। সুপার এডমিনের অনুমোদনের পর কার্যকর হবে।' };
  }

  const forbidden = ['BP_Number', 'Photo_File_ID', 'Photo_Uploaded_By_Member', 'Signature_File_ID', 'Approved_By', 'Approved_At', 'Perm_District', 'Perm_Thana'];
  const cleanAfter = {};
  const before = {};

  const jsonArrayCols = ['Education_JSON', 'Family_JSON', 'Training_JSON', 'Experience_JSON'];
  Object.keys(proposedAfter || {}).forEach(function (k) {
    if (forbidden.indexOf(k) !== -1) return;
    if (MEMBER_HEADERS.indexOf(k) === -1) return;
    let newVal = typeof proposedAfter[k] === 'object' ? JSON.stringify(proposedAfter[k]) : normText_(proposedAfter[k]);
    let oldVal = normText_(current[k] || '');
    if (jsonArrayCols.indexOf(k) !== -1) {
      const newArr = safeJsonParse_(newVal, []);
      const oldArr = safeJsonParse_(oldVal, []);
      newVal = Array.isArray(newArr) && newArr.length ? JSON.stringify(newArr) : '';
      oldVal = Array.isArray(oldArr) && oldArr.length ? JSON.stringify(oldArr) : '';
    }
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) {
      newVal = normalizeMobile_(newVal);
      oldVal = normalizeMobile_(oldVal);
    }
    if (k === 'Perm_Union') {
      newVal = normalizeDumkiUnion_(newVal);
      oldVal = normalizeDumkiUnion_(oldVal);
    }
    if (newVal !== oldVal) {
      before[k] = oldVal;
      cleanAfter[k] = newVal;
    }
  });

  if (Object.keys(cleanAfter).length === 0) {
    return { success: false, message: 'কোনো তথ্য পরিবর্তন করা হয়নি।' };
  }

  const typeLabel = cleanAfter.Account_Status === 'অবসরপ্রাপ্ত'
    ? 'Retirement_Status_Change'
    : ((cleanAfter.Main_Unit || cleanAfter.Unit || cleanAfter.Sub_Unit !== undefined) ? 'Workplace_Change' : 'Profile_Edit');
  const summaryTitle = typeLabel === 'Retirement_Status_Change'
    ? (current.Name_BN + ' — অবসর / চাকুরীর অবস্থা পরিবর্তন আবেদন')
    : (typeLabel === 'Workplace_Change'
      ? (current.Name_BN + ' — কর্মস্থল পরিবর্তন আবেদন')
      : (current.Name_BN + ' — প্রোফাইল তথ্য হালনাগাদ'));

  appendObjectRow_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, {
    Request_ID: reqId,
    BP_Number: s.bp,
    Request_Type: typeLabel,
    Summary_Title: summaryTitle,
    Before_JSON: JSON.stringify(before),
    After_JSON: JSON.stringify(cleanAfter),
    Reason: normText_(reason || ''),
    Status: 'Pending',
    Requested_At: nowIso_(),
    Approved_By: '',
    Approved_At: '',
    Admin_Remarks: ''
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'CHANGE_REQUEST_SUBMITTED', s.bp, summaryTitle + ' (' + reqId + ')');
  return { success: true, requestId: reqId, message: 'পরিবর্তনের আবেদন জমা হয়েছে। সুপার এডমিনের অনুমোদনের পর মূল ডাটাবেজ হালনাগাদ হবে।' };
}

function listChangeRequests(token, statusFilter) {
  requirePermission_(token, 'APPROVE_CHANGES');
  const rows = sheetToObjectsCached_(SHEETS.CHANGE_REQ);
  return {
    success: true,
    requests: rows.filter(function (r) {
      return !statusFilter || r.Status === statusFilter;
    }).map(function (r) {
      return {
        requestId: r.Request_ID,
        bpNumber: normalizeBp_(r.BP_Number),
        requestType: r.Request_Type,
        summaryTitle: r.Summary_Title,
        before: safeJsonParse_(r.Before_JSON, {}),
        after: safeJsonParse_(r.After_JSON, {}),
        reason: r.Reason,
        status: r.Status,
        requestedAt: r.Requested_At,
        approvedBy: r.Approved_By,
        approvedAt: r.Approved_At,
        adminRemarks: r.Admin_Remarks
      };
    })
  };
}

function decideChangeRequest(token, requestId, decision, remarks) {
  const s = requirePermission_(token, 'APPROVE_CHANGES');
  const rows = sheetToObjectsCached_(SHEETS.CHANGE_REQ);
  const req = rows.find(function (r) { return r.Request_ID === requestId; });
  if (!req || req.Status !== 'Pending') {
    return { success: false, message: 'অপেক্ষমাণ পরিবর্তন আবেদন পাওয়া যায়নি।' };
  }

  const now = nowIso_();
  if (decision === 'Rejected') {
    updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
      Status: 'Rejected',
      Approved_By: s.bp,
      Approved_At: now,
      Admin_Remarks: normText_(remarks || 'বাতিল')
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'REJECT_CHANGE_REQUEST', req.BP_Number, 'আবেদন বাতিল (' + requestId + ')');
    return { success: true, message: 'আবেদন বাতিল করা হয়েছে।' };
  }

  const before = safeJsonParse_(req.Before_JSON, {});
  const after = safeJsonParse_(req.After_JSON, {});
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const current = members.find(function (m) { return normalizeBp_(m.BP_Number) === normalizeBp_(req.BP_Number); });
  if (!current) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  if (req.Request_Type === 'Delete_Request') {
    if (s.role !== 'super_admin') {
      return { success: false, message: 'ডিলিট আবেদন অনুমোদন শুধু সুপার এডমিন করতে পারবেন।' };
    }
    if (after.deleteAll) {
      appendObjectRow_(SHEETS.TRASH, TRASH_HEADERS, Object.assign({}, current, {
        Deleted_By: s.bp, Deleted_At: now, Delete_Reason: req.Reason || 'সদস্য অনুরোধ অনুমোদিত'
      }));
      deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
      updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', current.BP_Number, { Status: 'Suspended', Updated_At: now });
    } else if (Array.isArray(after.deleteFields) && after.deleteFields.length) {
      const clearPatch = { Updated_At: now };
      after.deleteFields.forEach(function (f) {
        if (MEMBER_HEADERS.indexOf(f) !== -1 && f !== 'BP_Number') clearPatch[f] = '';
      });
      updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number, clearPatch);
    }
    updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
      Status: 'Approved', Approved_By: s.bp, Approved_At: now, Admin_Remarks: normText_(remarks || 'অনুমোদিত')
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'APPROVE_DELETE_REQUEST', current.BP_Number, req.Summary_Title);
    return { success: true, message: 'ডিলিট আবেদন অনুমোদিত ও কার্যকর হয়েছে।' };
  }

  const patch = Object.assign({}, after, { Updated_At: now });
  if (patch.DOB) patch.Retirement_Date = calcRetirementDate_(patch.DOB);
  if (patch.Mobile !== undefined) patch.Mobile = normalizeMobile_(patch.Mobile);
  if (patch.Official_Mobile !== undefined) patch.Official_Mobile = normalizeMobile_(patch.Official_Mobile);
  if (patch.Emergency_Contact !== undefined) patch.Emergency_Contact = normalizeMobile_(patch.Emergency_Contact);
  if (patch.Perm_Union !== undefined) patch.Perm_Union = normalizeDumkiUnion_(patch.Perm_Union);

  if (after.Account_Status === 'অবসরপ্রাপ্ত') {
    const mergedRet = Object.assign({}, current, patch, {
      Account_Status: 'অবসরপ্রাপ্ত',
      Retired_Date: patch.Retirement_Date || current.Retirement_Date || (current.DOB ? calcRetirementDate_(current.DOB) : now.slice(0, 10)),
      Retired_Order_No: normText_(remarks || req.Reason || 'সদস্য আবেদন অনুমোদিত'),
      Retired_Remarks: normText_(req.Reason || 'অবসরপ্রাপ্ত তালিকায় স্থানান্তর'),
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, mergedRet);
    deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
  } else {
    updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number, patch);
  }

  if (after.Name_BN) {
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', current.BP_Number, {
      Name_BN: after.Name_BN, Updated_At: now
    });
  }

  if (after.Main_Unit || after.Unit || after.Sub_Unit) {
    appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
      History_ID: 'POST-' + Date.now(),
      BP_Number: normalizeBp_(current.BP_Number),
      From_Main_Unit: current.Main_Unit || '',
      From_Unit: current.Unit || '',
      From_Sub_Unit: current.Sub_Unit || '',
      To_Main_Unit: after.Main_Unit || current.Main_Unit || '',
      To_Unit: after.Unit || current.Unit || '',
      To_Sub_Unit: after.Sub_Unit !== undefined ? after.Sub_Unit : (current.Sub_Unit || ''),
      Posting_Rank: after.Rank || current.Rank || '',
      Order_No: normText_(remarks || req.Reason || 'অনুমোদিত বদলি'),
      Effective_Date: after.Unit_Join_Date || now.slice(0, 10),
      Leave_Date: '',
      Approved_By: s.bp,
      Recorded_At: now
    });
  }

  saveAddressIfNew_({
    division: after.Present_Division || current.Present_Division,
    district: after.Present_District || current.Present_District,
    thana: after.Present_Thana || current.Present_Thana,
    union: after.Present_Union || current.Present_Union,
    village: after.Present_Village || current.Present_Village,
    ward: after.Present_Ward || current.Present_Ward
  });

  updateRowByKey_(SHEETS.CHANGE_REQ, CHANGE_REQ_HEADERS, 'Request_ID', requestId, {
    Status: 'Approved', Approved_By: s.bp, Approved_At: now, Admin_Remarks: normText_(remarks || 'অনুমোদিত')
  });

  bumpCacheVersion_();
  logEditHistory_(s.bp, current.BP_Number, Object.keys(after), before, after, 'Change Request: ' + requestId);
  logActivity_(s.bp, s.role, 'APPROVE_CHANGE_REQUEST', current.BP_Number, 'তথ্য/কর্মস্থল পরিবর্তন অনুমোদন (' + requestId + ')');
  return {
    success: true,
    message: after.Account_Status === 'অবসরপ্রাপ্ত'
      ? 'পরিবর্তন আবেদন অনুমোদিত হয়েছে এবং সদস্যকে অবসরপ্রাপ্ত তালিকায় স্থানান্তর করা হয়েছে।'
      : 'পরিবর্তন আবেদন অনুমোদিত ও মূল ডাটাবেজ আপডেট হয়েছে।'
  };
}

function adminDirectUpdateMember(token, targetBpInput, updatedObj, reason) {
  const s = requirePermission_(token, 'MANAGE_MEMBERS');
  const bp = normalizeBp_(targetBpInput);
  let inRetired = false;
  let current = sheetToObjectsCached_(SHEETS.MEMBERS).find(function (m) { return normalizeBp_(m.BP_Number) === bp; });
  if (!current) {
    current = sheetToObjectsCached_(SHEETS.RETIRED).find(function (m) { return normalizeBp_(m.BP_Number) === bp; });
    inRetired = Boolean(current);
  }
  if (!current) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const now = nowIso_();
  const before = {};
  const after = {};
  const patch = { Updated_At: now };

  Object.keys(updatedObj || {}).forEach(function (k) {
    if (k === 'BP_Number' || k === 'Perm_District' || k === 'Perm_Thana' || MEMBER_HEADERS.indexOf(k) === -1) return;
    if (SENSITIVE_FIELDS.indexOf(k) !== -1 && !canViewSensitiveOf_(s, bp)) {
      if (k === 'Family_JSON') {
        const submittedFam = safeJsonParse_(updatedObj[k], []);
        if (Array.isArray(submittedFam) && submittedFam.length > 0) {
          const existingFam = safeJsonParse_(current.Family_JSON, []);
          const mergedFam = existingFam.concat(submittedFam);
          const famStr = JSON.stringify(mergedFam);
          if (famStr !== normText_(current.Family_JSON || '')) {
            before.Family_JSON = '[সংরক্ষিত]';
            after.Family_JSON = famStr;
            patch.Family_JSON = famStr;
          }
        }
      }
      return;
    }
    let nv = typeof updatedObj[k] === 'object' ? JSON.stringify(updatedObj[k]) : normText_(updatedObj[k]);
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) nv = normalizeMobile_(nv);
    if (k === 'Perm_Union') nv = normalizeDumkiUnion_(nv);
    let ov = normText_(current[k] || '');
    if (MOBILE_TEXT_COLS.indexOf(k) !== -1) ov = normalizeMobile_(ov);
    if (k === 'Perm_Union') ov = normalizeDumkiUnion_(ov);
    if (nv !== ov) {
      before[k] = ov;
      after[k] = nv;
      patch[k] = nv;
    }
  });

  if (current.Perm_District !== DEFAULT_DISTRICT) patch.Perm_District = DEFAULT_DISTRICT;
  if (current.Perm_Thana !== DEFAULT_THANA) patch.Perm_Thana = DEFAULT_THANA;

  if (patch.DOB) {
    patch.Retirement_Date = calcRetirementDate_(patch.DOB);
  }

  if (updatedObj && updatedObj.photoBase64 && s.role === 'super_admin') {
    if (current.Photo_File_ID) {
      try { DriveApp.getFileById(current.Photo_File_ID).setTrashed(true); } catch (e) {}
    }
    const newPhotoId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, bp, updatedObj.photoBase64, updatedObj.photoMime || 'image/jpeg');
    patch.Photo_File_ID = newPhotoId;
    before.Photo_Updated = 'পূর্বের ছবি';
    after.Photo_Updated = 'নতুন ছবি আপলোড ও প্রতিস্থাপিত';
  }

  if (Object.keys(after).length === 0) {
    return { success: false, message: 'কোনো পরিবর্তন পাওয়া যায়নি।' };
  }

  const nextStatus = patch.Account_Status || current.Account_Status;
  if (!inRetired && nextStatus === 'অবসরপ্রাপ্ত') {
    const retObj = Object.assign({}, current, patch, {
      Account_Status: 'অবসরপ্রাপ্ত',
      Retired_Date: patch.Retirement_Date || current.Retirement_Date || (current.DOB ? calcRetirementDate_(current.DOB) : now.slice(0, 10)),
      Retired_Order_No: normText_(reason || 'অ্যাডমিন সম্পাদনা'),
      Retired_Remarks: 'স্ট্যাটাস পরিবর্তনের মাধ্যমে অবসরপ্রাপ্ত তালিকায় স্থানান্তর',
      Retired_By: s.bp,
      Recorded_At: now
    });
    appendObjectRow_(SHEETS.RETIRED, RETIRED_HEADERS, retObj);
    deleteRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', current.BP_Number);
  } else if (inRetired && nextStatus === 'চাকুরীরত') {
    const restored = Object.assign({}, current, patch, { Account_Status: 'চাকুরীরত' });
    appendObjectRow_(SHEETS.MEMBERS, MEMBER_HEADERS, restored);
    deleteRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', current.BP_Number);
  } else if (inRetired) {
    updateRowByKey_(SHEETS.RETIRED, RETIRED_HEADERS, 'BP_Number', bp, patch);
  } else {
    updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', bp, patch);
  }

  if (after.Name_BN) {
    updateRowByKey_(SHEETS.USER_ACCESS, USER_ACCESS_HEADERS, 'BP_Number', bp, {
      Name_BN: after.Name_BN, Updated_At: now
    });
  }

  if (after.Main_Unit || after.Unit || after.Sub_Unit) {
    appendObjectRow_(SHEETS.POSTING_HISTORY, POSTING_HISTORY_HEADERS, {
      History_ID: 'POST-' + Date.now(),
      BP_Number: bp,
      From_Main_Unit: current.Main_Unit || '',
      From_Unit: current.Unit || '',
      From_Sub_Unit: current.Sub_Unit || '',
      To_Main_Unit: after.Main_Unit || current.Main_Unit || '',
      To_Unit: after.Unit || current.Unit || '',
      To_Sub_Unit: after.Sub_Unit !== undefined ? after.Sub_Unit : (current.Sub_Unit || ''),
      Posting_Rank: after.Rank || current.Rank || '',
      Order_No: normText_(reason || 'অ্যাডমিন আপডেট'),
      Effective_Date: after.Unit_Join_Date || now.slice(0, 10),
      Leave_Date: '',
      Approved_By: s.bp,
      Recorded_At: now
    });
  }

  bumpCacheVersion_();
  logEditHistory_(s.bp, bp, Object.keys(after), before, after, reason || 'Admin Direct Edit');
  logActivity_(s.bp, s.role, 'ADMIN_EDIT_MEMBER', bp, 'সদস্যের তথ্য সম্পাদনা: ' + Object.keys(after).join(', '));
  return {
    success: true,
    message: (!inRetired && nextStatus === 'অবসরপ্রাপ্ত')
      ? 'তথ্য হালনাগাদ হয়েছে এবং সদস্যকে অবসরপ্রাপ্ত তালিকায় স্থানান্তর করা হয়েছে।'
      : 'সদস্যের তথ্য হালনাগাদ হয়েছে।'
  };
}
`;

const UNIT_ADDRESS_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: unit_address_service.gs
 * 3-Tier Workplace Management + Excel Bulk Import + Cached Address Master
 * (Guaranteed 5 Official Unions of Dumki Upazila)
 * ═══════════════════════════════════════════════════════════════════════
 */

function getUnitsAndAddressOptions() {
  const ver = getCacheVersion_();
  const cKey = 'UNIT_ADDR_V' + ver;
  const cached = _MEM_SHEET_CACHE[cKey] || cacheGetJson_(cKey);
  if (cached) return cached;

  const units = sheetToObjectsCached_(SHEETS.UNITS_MASTER).filter(function (u) {
    return u.Is_Active !== 'FALSE';
  });
  const addresses = sheetToObjectsCached_(SHEETS.ADDRESS_MASTER);

  const mainUnitMap = {};
  units.forEach(function (u) {
    if (!mainUnitMap[u.Main_Unit]) mainUnitMap[u.Main_Unit] = [];
    if (mainUnitMap[u.Main_Unit].indexOf(u.Unit_Name) === -1) {
      mainUnitMap[u.Main_Unit].push(u.Unit_Name);
    }
  });

  const divisions = [];
  const districts = [];
  const thanas = [];
  const unions = DUMKI_UNIONS.slice();
  const villages = [];
  const wards = [];

  addresses.forEach(function (a) {
    if (a.Division && divisions.indexOf(a.Division) === -1) divisions.push(a.Division);
    if (a.District && districts.indexOf(a.District) === -1) districts.push(a.District);
    if (a.Upazila_Thana && thanas.indexOf(a.Upazila_Thana) === -1) thanas.push(a.Upazila_Thana);
    const cu = normalizeDumkiUnion_(a.Union);
    if (cu && unions.indexOf(cu) === -1) unions.push(cu);
    if (a.Village && villages.indexOf(a.Village) === -1) villages.push(a.Village);
    if (a.Ward_No && wards.indexOf(a.Ward_No) === -1) wards.push(a.Ward_No);
  });

  const out = {
    success: true,
    mainUnits: Object.keys(mainUnitMap),
    unitsByMainUnit: mainUnitMap,
    unitRows: units,
    addressRows: addresses,
    addressOptions: {
      divisions: divisions.length ? divisions : [DEFAULT_DIVISION],
      districts: districts.length ? districts : [DEFAULT_DISTRICT],
      thanas: thanas.length ? thanas : [DEFAULT_THANA],
      permUnions: DUMKI_UNIONS.slice(),
      unions: unions,
      villages: villages,
      wards: wards
    }
  };
  _MEM_SHEET_CACHE[cKey] = out;
  cachePutJson_(cKey, out, 600);
  return out;
}

function addUnitEntry(token, mainUnit, unitName) {
  const s = requirePermission_(token, 'MANAGE_UNITS');
  const mu = normText_(mainUnit);
  const un = normText_(unitName);
  if (!mu || !un) return { success: false, message: 'Main Unit এবং Unit উভয় নাম লিখুন।' };

  const key = normKey_(mu + '|' + un);
  const existing = sheetToObjectsCached_(SHEETS.UNITS_MASTER);
  if (existing.some(function (u) { return u.Normalized_Key === key; })) {
    return { success: false, message: 'এই Main Unit ও Unit ইতোমধ্যে তালিকায় রয়েছে।' };
  }

  appendObjectRow_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS, {
    Unit_ID: 'UNIT-' + Date.now(),
    Main_Unit: mu,
    Unit_Name: un,
    Normalized_Key: key,
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'UNIT_ADDED', '', mu + ' → ' + un);
  return { success: true, message: 'নতুন ইউনিট সফলভাবে যুক্ত হয়েছে।' };
}

function bulkImportUnitsFromText(token, rawText) {
  const s = requirePermission_(token, 'MANAGE_UNITS');
  const lines = String(rawText || '').split(/\\r?\\n/);
  const existing = sheetToObjectsCached_(SHEETS.UNITS_MASTER);
  const seen = {};
  existing.forEach(function (u) { seen[u.Normalized_Key] = true; });

  let added = 0, skipped = 0;
  const now = nowIso_();
  const batchRows = [];

  lines.forEach(function (line, idx) {
    const clean = line.trim();
    if (!clean) return;
    const parts = clean.indexOf('\\t') !== -1 ? clean.split('\\t') : clean.split(',');
    if (parts.length < 2) { skipped++; return; }
    const mu = normText_(parts[0]);
    const un = normText_(parts.slice(1).join(', '));
    if (!mu || !un || (idx === 0 && /main.?unit/i.test(mu))) return;

    const key = normKey_(mu + '|' + un);
    if (seen[key]) { skipped++; return; }
    seen[key] = true;

    batchRows.push(['UNIT-' + (Date.now() + idx), mu, un, key, 'TRUE', s.bp, now]);
    added++;
  });

  if (batchRows.length) {
    const sheet = ensureSheet_(SHEETS.UNITS_MASTER, UNITS_MASTER_HEADERS);
    sheet.getRange(sheet.getLastRow() + 1, 1, batchRows.length, UNITS_MASTER_HEADERS.length).setValues(batchRows);
  }

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'UNIT_BULK_IMPORT', '', 'যোগ হয়েছে: ' + added + ', ডুপ্লিকেট/বাদ: ' + skipped);
  return {
    success: true,
    message: 'ইমপোর্ট সম্পন্ন! নতুন যুক্ত: ' + toBanglaNumber_(added) + 'টি, ডুপ্লিকেট/বাদ: ' + toBanglaNumber_(skipped) + 'টি।'
  };
}

function saveAddressIfNew_(addr) {
  const div = normText_(addr.division || DEFAULT_DIVISION);
  const dist = normText_(addr.district || '');
  const th = normText_(addr.thana || '');
  const un = normalizeDumkiUnion_(addr.union || '');
  const vil = normText_(addr.village || '');
  const ward = normText_(addr.ward || '');
  if (!dist && !th && !un && !vil) return false;

  const key = normKey_([div, dist, th, un, vil, ward].join('|'));
  const existing = sheetToObjectsCached_(SHEETS.ADDRESS_MASTER);
  if (existing.some(function (a) { return a.Normalized_Key === key; })) {
    return false;
  }

  appendObjectRow_(SHEETS.ADDRESS_MASTER, ADDRESS_MASTER_HEADERS, {
    Address_ID: 'ADDR-' + Date.now() + Math.floor(Math.random() * 100),
    Division: div,
    District: dist,
    Upazila_Thana: th,
    Union: un,
    Village: vil,
    Ward_No: ward,
    Post_Office: normText_(addr.postOffice || ''),
    Post_Code: normText_(addr.postCode || ''),
    Normalized_Key: key,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  return true;
}

function addAddressEntryByAdmin(token, addr) {
  const s = requirePermission_(token, 'MANAGE_ADDRESSES');
  const added = saveAddressIfNew_(addr);
  if (!added) {
    return { success: false, message: 'এই ঠিকানা ইতোমধ্যে ডাটাবেজে রয়েছে অথবা তথ্য অসম্পূর্ণ।' };
  }
  logActivity_(s.bp, s.role, 'ADDRESS_ADDED', '', [addr.district, addr.thana, addr.union, addr.village].filter(Boolean).join(', '));
  return { success: true, message: 'ঠিকানা সফলভাবে সংরক্ষিত হয়েছে।' };
}
`;

const MEDIA_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: media_service.gs
 * Private Drive Folders + Cached Base64 Image Proxy for High Speed
 * ═══════════════════════════════════════════════════════════════════════
 */

function getOrCreatePrivateFolder_(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(folderName);
}

function trashOldBaseMediaFiles_(folder, baseName) {
  ['.jpg', '.jpeg', '.png'].forEach(function (ext) {
    const existing = folder.getFilesByName(baseName + ext);
    while (existing.hasNext()) existing.next().setTrashed(true);
  });
}

function saveDriveMediaFile_(folderName, baseName, base64Data, mimeType) {
  const cleanB64 = String(base64Data || '').replace(/^data:[^;]+;base64,/, '').replace(/\\s+/g, '');
  if (!cleanB64) {
    throw new Error('ছবির ডেটা খালি বা অকার্যকর।');
  }
  const bytes = Utilities.base64Decode(cleanB64);
  if (!bytes || !bytes.length) {
    throw new Error('ছবির ডেটা ডিকোড করা যায়নি।');
  }
  if (bytes.length > MAX_PHOTO_BYTES) {
    throw new Error('ছবির সাইজ সর্বোচ্চ ৫০০ কেবি (500 KB) অনুমোদিত! আপনার ফাইলটি ' + Math.ceil(bytes.length / 1024) + ' কেবি। অনুগ্রহ করে ৫০০ কেবির কম সাইজের ছবি আপলোড করুন।');
  }
  const folder = getOrCreatePrivateFolder_(folderName);
  const safeMime = String(mimeType || 'image/jpeg').indexOf('png') !== -1 ? 'image/png' : 'image/jpeg';
  const ext = safeMime === 'image/png' ? '.png' : '.jpg';
  const fileName = baseName + ext;
  trashOldBaseMediaFiles_(folder, baseName);
  const blob = Utilities.newBlob(bytes, safeMime, fileName);
  return folder.createFile(blob).getId();
}

function renameOrKeepDrivePhoto_(fileId, targetName) {
  try {
    const file = DriveApp.getFileById(fileId);
    const folder = getOrCreatePrivateFolder_(DRIVE_FOLDERS.PHOTOS);
    const existing = folder.getFilesByName(targetName);
    while (existing.hasNext()) {
      const f = existing.next();
      if (f.getId() !== fileId) f.setTrashed(true);
    }
    file.setName(targetName);
    return file.getId();
  } catch (e) {
    return fileId;
  }
}

function readDriveDataUrlSafe_(fileId) {
  if (!fileId) return '';
  try {
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const bytes = blob.getBytes();
    if (!bytes || !bytes.length) return '';
    let mime = blob.getContentType() || 'image/jpeg';
    if (mime.indexOf('image/') !== 0) mime = 'image/jpeg';
    return 'data:' + mime + ';base64,' + Utilities.base64Encode(bytes);
  } catch (e) {
    return '';
  }
}

function readDriveDataUrlCached_(fileId) {
  if (!fileId) return '';
  const cKey = 'IMG_' + fileId;
  try {
    const cache = CacheService.getScriptCache();
    const hit = cache.get(cKey);
    if (hit) return hit;
    const dataUrl = readDriveDataUrlSafe_(fileId);
    if (dataUrl && dataUrl.length < 95000) {
      cache.put(cKey, dataUrl, 21600);
    }
    return dataUrl;
  } catch (e) {
    return readDriveDataUrlSafe_(fileId);
  }
}

function uploadOwnPhotoOnce(token, base64Data, mimeType) {
  const s = requireSession_(token);
  if (!base64Data) return { success: false, message: 'ছবির ডেটা পাওয়া যায়নি।' };

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; });
  if (!m) return { success: false, message: 'সদস্য প্রোফাইল পাওয়া যায়নি।' };

  if (m.Photo_Uploaded_By_Member === 'TRUE' && m.Photo_File_ID) {
    return {
      success: false,
      message: 'আপনি ইতোমধ্যে একবার ছবি আপলোড করেছেন। ছবি পরিবর্তন করতে চাইলে সুপার এডমিনের সাথে যোগাযোগ করুন।'
    };
  }

  let fileId = '';
  try {
    fileId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, s.bp, base64Data, mimeType || 'image/jpeg');
  } catch (err) {
    return { success: false, message: (err && err.message) || 'ছবি আপলোড ব্যর্থ।' };
  }
  updateRowByKey_(SHEETS.MEMBERS, MEMBER_HEADERS, 'BP_Number', s.bp, {
    Photo_File_ID: fileId,
    Photo_Uploaded_By_Member: 'TRUE',
    Updated_At: nowIso_()
  });

  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'MEMBER_PHOTO_UPLOAD', s.bp, 'সদস্য প্রথমবারের মতো নিজের ছবি আপলোড করেছেন');
  return {
    success: true,
    photoDataUrl: readDriveDataUrlCached_(fileId),
    message: 'ছবি সফলভাবে আপলোড হয়েছে।'
  };
}

function superAdminManageMedia(token, targetBpInput, kind, action, base64Data, mimeType) {
  const s = requireRole_(token, ['super_admin']);
  const bp = normalizeBp_(targetBpInput);
  let targetSheet = SHEETS.MEMBERS;
  let targetHeaders = MEMBER_HEADERS;
  let m = sheetToObjectsCached_(SHEETS.MEMBERS).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjectsCached_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
    if (m) {
      targetSheet = SHEETS.RETIRED;
      targetHeaders = RETIRED_HEADERS;
    }
  }
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const isSig = kind === 'signature';
  const fieldId = isSig ? 'Signature_File_ID' : 'Photo_File_ID';
  const folder = isSig ? DRIVE_FOLDERS.SIGNATURES : DRIVE_FOLDERS.PHOTOS;

  if (action === 'delete') {
    if (m[fieldId]) {
      try { CacheService.getScriptCache().remove('IMG_' + m[fieldId]); } catch (e) {}
      try { DriveApp.getFileById(m[fieldId]).setTrashed(true); } catch (e) {}
    }
    const patch = { Updated_At: nowIso_() };
    patch[fieldId] = '';
    if (!isSig) patch.Photo_Uploaded_By_Member = 'FALSE';
    updateRowByKey_(targetSheet, targetHeaders, 'BP_Number', bp, patch);
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'SUPERADMIN_MEDIA_DELETE', bp, (isSig ? 'স্বাক্ষর' : 'ছবি') + ' মুছে ফেলা হয়েছে');
    return { success: true, message: 'ফাইল মুছে ফেলা হয়েছে।' };
  }

  if (!base64Data) return { success: false, message: 'ফাইল নির্বাচন করুন।' };
  if (m[fieldId]) {
    try { CacheService.getScriptCache().remove('IMG_' + m[fieldId]); } catch (e) {}
    try { DriveApp.getFileById(m[fieldId]).setTrashed(true); } catch (e) {}
  }

  const newId = saveDriveMediaFile_(folder, bp + (isSig ? '_SIGN' : ''), base64Data, mimeType || 'image/jpeg');
  const patch = { Updated_At: nowIso_() };
  patch[fieldId] = newId;
  updateRowByKey_(targetSheet, targetHeaders, 'BP_Number', bp, patch);
  bumpCacheVersion_();

  logActivity_(s.bp, s.role, 'SUPERADMIN_MEDIA_UPLOAD', bp, 'সুপার এডমিন ' + (isSig ? 'স্বাক্ষর' : 'ছবি') + ' আপলোড/পরিবর্তন করেছেন');
  return {
    success: true,
    dataUrl: readDriveDataUrlCached_(newId),
    message: (isSig ? 'স্বাক্ষর' : 'ছবি') + ' সফলভাবে সংরক্ষিত ও পূর্বের ছবি প্রতিস্থাপিত হয়েছে।'
  };
}

function getAuthenticatedMemberPhoto(token, targetBpInput) {
  requireSession_(token);
  const bp = normalizeBp_(targetBpInput);
  let m = sheetToObjectsCached_(SHEETS.MEMBERS).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjectsCached_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  }
  if (!m || !m.Photo_File_ID) return { success: true, dataUrl: '' };
  return { success: true, dataUrl: readDriveDataUrlCached_(m.Photo_File_ID) };
}
`;

const COMMUNITY_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: community_service.gs
 * News Ticker, Welcome Popup, Birthday List, Message Center & Polls
 * (Cached sheet reads for fast response)
 * ═══════════════════════════════════════════════════════════════════════
 */

function getNewsTickerItems() {
  const rows = sheetToObjectsCached_(SHEETS.NEWS).filter(function (n) { return n.Is_Active !== 'FALSE'; });
  return { success: true, items: rows };
}

function saveNewsTickerItem(token, item) {
  const s = requirePermission_(token, 'MANAGE_NEWS');
  const title = normText_(item.title);
  const body = normText_(item.body || '');
  if (!title) return { success: false, message: 'সংবাদের শিরোনাম লিখুন।' };

  if (item.newsId) {
    updateRowByKey_(SHEETS.NEWS, NEWS_HEADERS, 'News_ID', item.newsId, {
      Title: title,
      Body: body,
      Priority: item.priority || 'normal',
      Is_Active: item.isActive === false ? 'FALSE' : 'TRUE'
    });
    bumpCacheVersion_();
    logActivity_(s.bp, s.role, 'NEWS_UPDATED', '', title);
    return { success: true, message: 'নিউজ আপডেট হয়েছে।' };
  }

  appendObjectRow_(SHEETS.NEWS, NEWS_HEADERS, {
    News_ID: 'NEWS-' + Date.now(),
    Title: title,
    Body: body,
    Priority: item.priority || 'normal',
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  logActivity_(s.bp, s.role, 'NEWS_CREATED', '', title);
  return { success: true, message: 'নতুন নোটিশ/নিউজ প্রকাশ হয়েছে।' };
}

function getWelcomePopupData(token) {
  const s = requireSession_(token);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; }) || {};
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'MM-dd');
  const isBirthday = m.DOB && String(m.DOB).slice(5, 10) === today;

  return {
    success: true,
    bpNumber: s.bp,
    nameBn: m.Name_BN || s.name,
    rank: m.Rank || '',
    unit: [m.Main_Unit, m.Unit, m.Sub_Unit].filter(Boolean).join(' • '),
    joinDate: m.Unit_Join_Date || '',
    isBirthday: Boolean(isBirthday),
    photoDataUrl: m.Photo_File_ID ? readDriveDataUrlCached_(m.Photo_File_ID) : ''
  };
}

function getBirthdayCalendar(token, monthZeroBased) {
  requireSession_(token);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const now = new Date();
  const targetMonth = monthZeroBased !== undefined && monthZeroBased !== null ? Number(monthZeroBased) : now.getMonth();
  const todayMd = Utilities.formatDate(now, 'Asia/Dhaka', 'MM-dd');

  const todayList = [];
  const monthList = [];

  members.forEach(function (m) {
    if (!m.DOB || String(m.DOB).length < 10) return;
    const parts = String(m.DOB).split('-');
    if (parts.length < 3) return;
    const mm = Number(parts[1]) - 1;
    const dd = Number(parts[2]);
    const entry = {
      bpNumber: normalizeBp_(m.BP_Number),
      nameBn: m.Name_BN,
      rank: m.Rank,
      unit: m.Unit,
      mobile: normalizeMobile_(m.Mobile),
      day: dd,
      month: mm + 1
    };
    if (String(m.DOB).slice(5, 10) === todayMd) todayList.push(entry);
    if (mm === targetMonth) monthList.push(entry);
  });

  monthList.sort(function (a, b) { return a.day - b.day; });
  return { success: true, today: todayList, monthList: monthList, groupUrl: WHATSAPP_GROUP_URL };
}

function getMessageCenterData(token) {
  const s = requireSession_(token);
  const msgs = sheetToObjectsCached_(SHEETS.MESSAGES).filter(function (m) {
    if (m.Channel === 'public') return true;
    if (m.Channel === 'admin' && (s.role === 'admin' || s.role === 'super_admin')) return true;
    return normalizeBp_(m.Sender_BP) === s.bp || normalizeBp_(m.Target_BP) === s.bp || normalizeBp_(m.Mention_BP) === s.bp;
  }).slice(-100);

  const polls = sheetToObjectsCached_(SHEETS.POLLS).filter(function (p) { return p.Is_Active !== 'FALSE'; });
  const votes = sheetToObjectsCached_(SHEETS.VOTES);

  const pollCards = polls.map(function (p) {
    const opts = safeJsonParse_(p.Options_JSON, []);
    const pVotes = votes.filter(function (v) { return v.Poll_ID === p.Poll_ID; });
    const myVote = pVotes.find(function (v) { return normalizeBp_(v.Voter_BP) === s.bp; });
    const counts = opts.map(function (_, idx) {
      return pVotes.filter(function (v) { return Number(v.Option_Index) === idx; }).length;
    });
    return {
      pollId: p.Poll_ID,
      question: p.Question,
      options: opts,
      counts: counts,
      totalVotes: pVotes.length,
      myOption: myVote ? Number(myVote.Option_Index) : -1,
      createdAt: p.Created_At
    };
  });

  return { success: true, messages: msgs, polls: pollCards };
}

function postCenterMessage(token, payload) {
  const s = requireSession_(token);
  const text = normText_(payload.text);
  if (!text) return { success: false, message: 'বার্তা লিখুন।' };

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const me = members.find(function (x) { return normalizeBp_(x.BP_Number) === s.bp; }) || {};

  let imgId = '';
  if (payload.imageBase64) {
    imgId = saveDriveMediaFile_(DRIVE_FOLDERS.PHOTOS, 'MSG_' + Date.now(), payload.imageBase64, 'image/jpeg');
  }

  appendObjectRow_(SHEETS.MESSAGES, MESSAGES_HEADERS, {
    Msg_ID: 'MSG-' + Date.now(),
    Channel: payload.channel || 'public',
    Sender_BP: s.bp,
    Sender_Name: me.Name_BN || s.name,
    Sender_Rank: me.Rank || s.role,
    Target_BP: normalizeBp_(payload.targetBp || ''),
    Mention_BP: normalizeBp_(payload.mentionBp || ''),
    Text: text,
    Image_File_ID: imgId,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  return { success: true, message: 'বার্তা পাঠানো হয়েছে।' };
}

function createCenterPoll(token, question, optionsArr) {
  const s = requireRole_(token, ['super_admin', 'admin']);
  const q = normText_(question);
  const opts = (optionsArr || []).map(normText_).filter(Boolean);
  if (!q || opts.length < 2) return { success: false, message: 'প্রশ্ন এবং কমপক্ষে ২টি অপশন দিন।' };

  appendObjectRow_(SHEETS.POLLS, POLLS_HEADERS, {
    Poll_ID: 'POLL-' + Date.now(),
    Question: q,
    Options_JSON: JSON.stringify(opts),
    Is_Active: 'TRUE',
    Created_By: s.bp,
    Created_At: nowIso_()
  });
  bumpCacheVersion_();
  return { success: true, message: 'পোল তৈরি হয়েছে।' };
}

function voteCenterPoll(token, pollId, optionIndex) {
  const s = requireSession_(token);
  const votes = sheetToObjectsCached_(SHEETS.VOTES);
  if (votes.some(function (v) { return v.Poll_ID === pollId && normalizeBp_(v.Voter_BP) === s.bp; })) {
    return { success: false, message: 'আপনি ইতোমধ্যে এই পোলে ভোট দিয়েছেন।' };
  }
  appendObjectRow_(SHEETS.VOTES, VOTES_HEADERS, {
    Vote_ID: 'VOTE-' + Date.now(),
    Poll_ID: pollId,
    Voter_BP: s.bp,
    Option_Index: String(optionIndex),
    Voted_At: nowIso_()
  });
  bumpCacheVersion_();
  return { success: true, message: 'ভোট গৃহীত হয়েছে।' };
}
`;

const AUDIT_SERVICE_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: audit_service.gs
 * Security Activity Logs & Field-Level Edit History (Cached Lookups)
 * ═══════════════════════════════════════════════════════════════════════
 */

function logActivity_(actorBp, actorRole, actionType, targetBp, details) {
  try {
    const cleanActor = normalizeBp_(actorBp);
    const members = sheetToObjectsCached_(SHEETS.MEMBERS);
    const m = members.find(function (x) { return normalizeBp_(x.BP_Number) === cleanActor; });
    appendObjectRow_(SHEETS.ACTIVITY_LOG, ACTIVITY_LOG_HEADERS, {
      Log_ID: 'LOG-' + Date.now(),
      Timestamp: nowIso_(),
      Actor_BP: cleanActor,
      Actor_Name: m ? m.Name_BN : cleanActor,
      Actor_Role: actorRole || '',
      Action_Type: actionType,
      Target_BP: normalizeBp_(targetBp || ''),
      Details: normText_(details || '')
    });
  } catch (e) {}
}

function logEditHistory_(actorBp, targetBp, changedFields, beforeObj, afterObj, reason) {
  try {
    appendObjectRow_(SHEETS.EDIT_HISTORY, EDIT_HISTORY_HEADERS, {
      Edit_ID: 'EDIT-' + Date.now(),
      Timestamp: nowIso_(),
      Actor_BP: normalizeBp_(actorBp),
      Target_BP: normalizeBp_(targetBp),
      Changed_Fields_JSON: JSON.stringify(changedFields || []),
      Before_JSON: JSON.stringify(beforeObj || {}),
      After_JSON: JSON.stringify(afterObj || {}),
      Reason: normText_(reason || '')
    });
  } catch (e) {}
}

function getAuditLogs(token, actionFilter, searchBp) {
  requirePermission_(token, 'VIEW_AUDIT_LOGS');
  const logs = sheetToObjectsCached_(SHEETS.ACTIVITY_LOG).slice().reverse();
  const q = normKey_(searchBp || '');
  const filtered = logs.filter(function (l) {
    if (actionFilter && l.Action_Type !== actionFilter) return false;
    if (q) {
      const hay = [l.Actor_BP, l.Actor_Name, l.Target_BP, l.Details].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }).slice(0, 200);

  const edits = sheetToObjectsCached_(SHEETS.EDIT_HISTORY).slice().reverse().slice(0, 100);
  return { success: true, logs: filtered, editHistory: edits };
}
`;

const REPORTS_EXPORT_GS = `/**
 * ═══════════════════════════════════════════════════════════════════════
 * File: reports_export.gs
 * Download Manager, Rank-Gender Force Summary, Permanent Union Summary &
 * Compact Centered Bangladesh Police PIMS Personal Information PDF Generator
 * ═══════════════════════════════════════════════════════════════════════
 */

function getDownloadReportData(token, reportType, filters) {
  const s = requireSession_(token);
  const f = filters || {};

  if (reportType === 'retired_members') {
    const retired = filterMemberList_(sheetToObjectsCached_(SHEETS.RETIRED), f);
    logActivity_(s.bp, s.role, 'EXPORT_RETIRED_REPORT', '', 'অবসরপ্রাপ্ত সদস্য রিপোর্ট (' + retired.length + ' জন)');
    return {
      success: true,
      title: 'অবসরপ্রাপ্ত পুলিশ সদস্য তালিকা',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'সর্বশেষ কর্মস্থল', 'অবসরের তারিখ', 'আদেশ নং / মন্তব্য', 'মোবাইল', 'রক্তের গ্রুপ'],
      rows: retired.map(function (m) {
        return [
          normalizeBp_(m.BP_Number), m.Name_BN, m.Rank, [m.Unit, m.Main_Unit].filter(Boolean).join(' / '),
          m.Retired_Date || m.Retirement_Date || '-', m.Retired_Order_No || m.Retired_Remarks || '-',
          normalizeMobile_(m.Mobile), m.Blood_Group || '-'
        ];
      })
    };
  }

  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  const filtered = filterMemberList_(members, f);

  if (reportType === 'full_sensitive_admin') {
    if (!hasPermission_(s, 'EXPORT_SENSITIVE_REPORTS')) {
      throw new Error('সংবেদনশীল তথ্যসহ পূর্ণাঙ্গ রিপোর্ট ডাউনলোডের অনুমতি আপনার নেই।');
    }
    logActivity_(s.bp, s.role, 'EXPORT_SENSITIVE_REPORT', '', 'পূর্ণাঙ্গ সংবেদনশীল রিপোর্ট (' + filtered.length + ' জন)');
    return {
      success: true,
      title: 'পূর্ণাঙ্গ পুলিশ সদস্য ডাটাবেজ রিপোর্ট (গোপনীয়)',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'Main Unit', 'Unit', 'Sub-Unit', 'মোবাইল', 'রক্ত', 'চাকুরীর মেয়াদ', 'বর্তমান কর্মকাল', 'NID', 'জন্ম তারিখ', 'স্বাভাবিক অবসর', 'পিতার নাম', 'বর্তমান ঠিকানা', 'স্থায়ী ঠিকানা'],
      rows: filtered.map(function (m) {
        return [
          normalizeBp_(m.BP_Number), m.Name_BN, m.Rank, m.Main_Unit, m.Unit, m.Sub_Unit, normalizeMobile_(m.Mobile), m.Blood_Group,
          calcDurationObj_(m.Recruitment_Date, '').text,
          calcDurationObj_(m.Unit_Join_Date, '').text,
          m.NID_No, m.DOB, m.DOB ? calcRetirementDate_(m.DOB) : m.Retirement_Date, m.Father_Name,
          [m.Present_Village, m.Present_Union, m.Present_Thana, m.Present_District].filter(Boolean).join(', '),
          [m.Perm_Village, normalizeDumkiUnion_(m.Perm_Union), DEFAULT_THANA, DEFAULT_DISTRICT].filter(Boolean).join(', ')
        ];
      })
    };
  }

  if (reportType === 'rank_gender_summary') {
    const map = {};
    POLICE_RANKS.forEach(function (rk) { map[rk] = { total: 0, male: 0, female: 0 }; });
    filtered.forEach(function (m) {
      const r = m.Rank || 'অনির্ধারিত';
      if (!map[r]) map[r] = { total: 0, male: 0, female: 0 };
      map[r].total++;
      if (m.Gender === 'মহিলা' || m.Gender === 'নারী') map[r].female++; else map[r].male++;
    });
    return {
      success: true,
      title: 'পদবী ও লিঙ্গভিত্তিক জনবল পরিসংখ্যান রিপোর্ট',
      headers: ['পদবী', 'মোট', 'পুরুষ', 'নারী'],
      rows: Object.keys(map).filter(function (k) { return map[k].total > 0; }).map(function (k) {
        return [k, map[k].total, map[k].male, map[k].female];
      })
    };
  }

  if (reportType === 'perm_union_summary') {
    const uCounts = {};
    DUMKI_UNIONS.forEach(function (u) { uCounts[u] = 0; });
    filtered.forEach(function (m) {
      const un = normalizeDumkiUnion_(m.Perm_Union || '') || 'অনির্ধারিত';
      uCounts[un] = (uCounts[un] || 0) + 1;
    });
    return {
      success: true,
      title: 'স্থায়ী ঠিকানার ইউনিয়নভিত্তিক সদস্য পরিসংখ্যান (দুমকি উপজেলা)',
      headers: ['স্থায়ী ইউনিয়ন', 'উপজেলা/থানা', 'জেলা', 'সদস্য সংখ্যা'],
      rows: Object.keys(uCounts).map(function (u) {
        return [u, DEFAULT_THANA, DEFAULT_DISTRICT, uCounts[u]];
      })
    };
  }

  if (reportType === 'unit_summary') {
    const counts = {};
    filtered.forEach(function (m) {
      const k = (m.Main_Unit || '-') + ' | ' + (m.Unit || '-') + ' | ' + (m.Sub_Unit || 'মূল');
      counts[k] = (counts[k] || 0) + 1;
    });
    return {
      success: true,
      title: 'ইউনিটভিত্তিক সদস্য পরিসংখ্যান রিপোর্ট',
      headers: ['Main Unit', 'Unit', 'Sub-Unit', 'সদস্য সংখ্যা'],
      rows: Object.keys(counts).map(function (k) {
        const p = k.split(' | ');
        return [p[0], p[1], p[2], counts[k]];
      })
    };
  }

  if (reportType === 'blood_group') {
    return {
      success: true,
      title: 'রক্তের গ্রুপ ভিত্তিক জরুরি ডিরেক্টরি',
      headers: ['BP নম্বর', 'নাম', 'পদবী', 'রক্তের গ্রুপ', 'মোবাইল', 'বর্তমান ইউনিট', 'স্থায়ী ইউনিয়ন'],
      rows: filtered.map(function (m) {
        return [normalizeBp_(m.BP_Number), m.Name_BN, m.Rank, m.Blood_Group || '-', normalizeMobile_(m.Mobile), m.Unit, normalizeDumkiUnion_(m.Perm_Union) || '-'];
      })
    };
  }

  logActivity_(s.bp, s.role, 'EXPORT_DIRECTORY_REPORT', '', 'সাধারণ সদস্য ডিরেক্টরি রিপোর্ট (' + filtered.length + ' জন)');
  return {
    success: true,
    title: APP_TITLE + ' — অনুমোদিত সদস্য তালিকা',
    headers: ['BP নম্বর', 'নাম', 'পদবী', 'Main Unit', 'Unit', 'Sub-Unit', 'মোবাইল', 'রক্তের গ্রুপ', 'চাকুরীর মেয়াদ', 'বর্তমান কর্মকাল', 'বর্তমান ঠিকানা', 'স্থায়ী ঠিকানা'],
    rows: filtered.map(function (m) {
      return [
        normalizeBp_(m.BP_Number), m.Name_BN, m.Rank, m.Main_Unit, m.Unit, m.Sub_Unit, normalizeMobile_(m.Mobile), m.Blood_Group,
        calcDurationObj_(m.Recruitment_Date, '').text,
        calcDurationObj_(m.Unit_Join_Date, '').text,
        [m.Present_Village, m.Present_Ward ? 'ওয়ার্ড-' + m.Present_Ward : '', m.Present_Union, m.Present_Thana, m.Present_District].filter(Boolean).join(', '),
        [m.Perm_Village, m.Perm_Ward ? 'ওয়ার্ড-' + m.Perm_Ward : '', normalizeDumkiUnion_(m.Perm_Union), DEFAULT_THANA, DEFAULT_DISTRICT].filter(Boolean).join(', ')
      ];
    })
  };
}

function buildMemberPimsSectionHtml_(m, s, allPostings) {
  const bp = normalizeBp_(m.BP_Number);
  const view = sanitizeMemberForViewer_(m, s);
  const photoUrl = m.Photo_File_ID ? readDriveDataUrlCached_(m.Photo_File_ID) : '';
  const postings = (allPostings || []).filter(function (p) { return normalizeBp_(p.BP_Number) === bp; });

  const esc = function (t) {
    return String(t == null || t === '' ? 'নাই' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  const eduList = safeJsonParse_(view.Education_JSON, []);
  const famList = view.Sensitive_Visible ? safeJsonParse_(view.Family_JSON, []) : [];
  const trnList = safeJsonParse_(view.Training_JSON, []);
  const expList = safeJsonParse_(view.Experience_JSON, []);

  const permAddr = [view.Perm_Village ? 'গ্রামঃ ' + view.Perm_Village : '', view.Perm_Union ? 'ইউনিয়নঃ ' + view.Perm_Union : '', view.Perm_Ward ? 'ওয়ার্ডঃ ' + view.Perm_Ward : '', view.Perm_Thana ? 'থানাঃ ' + view.Perm_Thana : '', view.Perm_District ? 'জেলাঃ ' + view.Perm_District : ''].filter(Boolean).join(', ');
  const presAddr = [view.Present_Village ? 'গ্রামঃ ' + view.Present_Village : '', view.Present_Union ? 'ইউনিয়নঃ ' + view.Present_Union : '', view.Present_Ward ? 'ওয়ার্ডঃ ' + view.Present_Ward : '', view.Present_Thana ? 'থানাঃ ' + view.Present_Thana : '', view.Present_District ? 'জেলাঃ ' + view.Present_District : ''].filter(Boolean).join(', ');

  const pairs = [
    ['নাম (বাংলা)', view.Name_BN],
    ['নাম (ইংরেজী)', view.Name_EN],
    ['পুলিশের আইডি (BP)', view.BP_Number],
    ['বর্তমান র‌্যাংক', view.Rank],
    ['কর্মরত পদ', view.Designation || view.Rank],
    ['ব্রাশ নং', view.Brush_No],
    ['বর্তমান কর্মস্থল', [view.Main_Unit, view.Unit, view.Sub_Unit].filter(Boolean).join(' / ')],
    ['সংযুক্ত ইউনিট', view.Attached_Unit],
    ['কর্মস্থলে যোগদান', view.Unit_Join_Date],
    ['বর্তমান কর্মকাল', view.Unit_Service_Text],
    ['চাকুরীতে যোগদান', view.Recruitment_Date],
    ['চাকুরীর মোট মেয়াদ', view.Total_Service_Text],
    ['যোগদানের পদবী', view.Joining_Rank || view.Rank],
    ['পদোন্নতির তারিখ', view.Promotion_Date],
    ['বিসিএস ব্যাচ', view.BCS_Batch],
    ['বর্তমান অবস্থা', view.Account_Status || 'চাকুরীরত'],
    ['রক্তের গ্রুপ', view.Blood_Group],
    ['লিঙ্গ', view.Gender],
    ['মোবাইল নম্বর', view.Mobile],
    ['মোবাইল (সরকারী)', view.Official_Mobile],
    ['নিজ জেলা', view.Home_District],
    ['দায়িত্ব / মন্তব্য', view.Duty_Comment]
  ];
  if (view.Sensitive_Visible) {
    pairs.push(
      ['পিতার নাম', view.Father_Name],
      ['মাতার নাম', view.Mother_Name],
      ['স্পাউসের নাম', view.Spouse_Name],
      ['স্পাউসের জেলা', view.Spouse_District],
      ['NID নং', view.NID_No],
      ['জন্ম তারিখ', view.DOB],
      ['স্বাভাবিক অবসর', view.Retirement_Date],
      ['বৈবাহিক অবস্থা', view.Marital_Status],
      ['উচ্চতা / ওজন', [view.Height, view.Weight].filter(Boolean).join(' / ')],
      ['ধর্ম', view.Religion],
      ['জরুরি যোগাযোগ', view.Emergency_Contact],
      ['ই-মেইল (ব্যক্তিগত)', view.Personal_Email]
    );
  }

  let kvRowsHtml = '';
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i];
    const b = pairs[i + 1];
    kvRowsHtml += '<tr>' +
      '<td class="lbl">' + esc(a[0]) + '</td><td class="val">' + esc(a[1]) + '</td>' +
      (b ? '<td class="lbl">' + esc(b[0]) + '</td><td class="val">' + esc(b[1]) + '</td>' : '<td class="lbl"></td><td class="val"></td>') +
      '</tr>';
  }
  kvRowsHtml += '<tr><td class="lbl">স্থায়ী ঠিকানা</td><td class="val" colspan="3">' + esc(permAddr) + '</td></tr>';
  kvRowsHtml += '<tr><td class="lbl">বর্তমান ঠিকানা</td><td class="val" colspan="3">' + esc(presAddr) + '</td></tr>';

  const eduTable = eduList.length
    ? '<div class="sec">শিক্ষাগত যোগ্যতা</div><table class="grid"><thead><tr><th>ডিগ্রী</th><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>বোর্ড</th><th>সন</th></tr></thead><tbody>' +
      eduList.map(function (e) { return '<tr><td>' + esc(e.degree) + '</td><td>' + esc(e.subject) + '</td><td>' + esc(e.institute) + '</td><td>' + esc(e.board) + '</td><td>' + esc(e.year) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const famTable = (view.Sensitive_Visible && famList.length)
    ? '<div class="sec">পারিবারিক তথ্য</div><table class="grid"><thead><tr><th>সম্পর্ক</th><th>নাম</th><th>NID</th><th>পেশা</th><th>রক্ত</th><th>মোবাইল</th></tr></thead><tbody>' +
      famList.map(function (f) { return '<tr><td>' + esc(f.relation) + '</td><td>' + esc(f.name) + '</td><td>' + esc(f.nid) + '</td><td>' + esc(f.occupation) + '</td><td>' + esc(f.blood) + '</td><td>' + esc(f.mobile) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const postTable = '<div class="sec">পূর্ববর্তী ও বর্তমান কর্মস্থল সমূহ</div><table class="grid"><thead><tr><th>কর্মস্থল</th><th>পদবী</th><th>আদেশ/কারণ</th><th>যোগদান</th><th>প্রস্থান</th><th>কর্মকাল</th></tr></thead><tbody>' +
    (postings.length ? postings.map(function (p) {
      const dur = calcDurationObj_(p.Effective_Date, p.Leave_Date || '');
      return '<tr><td>' + esc([p.To_Main_Unit, p.To_Unit, p.To_Sub_Unit].filter(Boolean).join(' / ')) + '</td><td>' + esc(p.Posting_Rank) + '</td><td>' + esc(p.Order_No) + '</td><td>' + esc(p.Effective_Date) + '</td><td>' + esc(p.Leave_Date || 'বর্তমান') + '</td><td>' + esc(dur.text) + '</td></tr>';
    }).join('') : '<tr><td colspan="6" style="text-align:center">তথ্য নেই</td></tr>') + '</tbody></table>';

  const trnTable = trnList.length
    ? '<div class="sec">প্রশিক্ষণ</div><table class="grid"><thead><tr><th>ধরন</th><th>নাম</th><th>প্রতিষ্ঠান</th><th>শুরু</th><th>শেষ</th></tr></thead><tbody>' +
      trnList.map(function (t) { return '<tr><td>' + esc(t.type) + '</td><td>' + esc(t.name) + '</td><td>' + esc(t.institute) + '</td><td>' + esc(t.start) + '</td><td>' + esc(t.end) + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  const expTable = expList.length
    ? '<div class="sec">অভিজ্ঞতা</div><table class="grid"><thead><tr><th>বিষয়</th><th>প্রতিষ্ঠান</th><th>যোগদান</th><th>প্রস্থান</th><th>দেশ</th></tr></thead><tbody>' +
      expList.map(function (x) { return '<tr><td>' + esc(x.subject) + '</td><td>' + esc(x.institute) + '</td><td>' + esc(x.start) + '</td><td>' + esc(x.end) + '</td><td>' + esc(x.country || 'বাংলাদেশ') + '</td></tr>'; }).join('') +
      '</tbody></table>' : '';

  return '<div class="pims-page">' +
    '<table class="hdr"><tr>' +
    '<td style="width:66px;text-align:left;"><img class="logo" src="' + BRAND_LOGO_DATA_URL + '"/></td>' +
    '<td class="title"><h1>ব্যক্তিগত তথ্য বিবরণী (PIMS)</h1><h2>' + esc(APP_TITLE) + '</h2></td>' +
    '<td style="width:74px;text-align:right;">' + (photoUrl ? '<img class="photo" src="' + photoUrl + '"/>' : '<div class="photo" style="line-height:80px;text-align:center;color:#94a3b8;font-size:9px;">ছবি নেই</div>') + '</td>' +
    '</tr></table>' +
    '<table class="kv">' + kvRowsHtml + '</table>' +
    eduTable + famTable + postTable + trnTable + expTable +
    '<div class="ft"><span>' + esc(APP_TITLE) + '</span><span>প্রিন্ট তারিখ: ' + esc(nowIso_()) + '</span></div>' +
    '</div>';
}

const PDF_FONT_LINK_ = '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap" rel="stylesheet">';
const PDF_COMMON_CSS_ = '@import url(\\'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap\\');' +
  '@page{size:A4;margin:10mm;}' +
  'body,table,th,td,h1,h2,div,span{font-family:\\'Noto Sans Bengali\\',\\'Noto Sans\\',Arial,sans-serif;}' +
  'body{color:#111827;margin:0;padding:6px 8px;font-size:10px;line-height:1.4;}' +
  '.pims-page{page-break-after:always;} .pims-page:last-child{page-break-after:auto;}' +
  'table.hdr{width:100%;border-collapse:collapse;border-bottom:2px solid #0f172a;margin-bottom:8px;}' +
  'table.hdr td{vertical-align:middle;padding-bottom:6px;}' +
  '.logo{width:54px;height:54px;border-radius:50%;object-fit:cover;border:1.5px solid #1e3a8a;}' +
  '.photo{width:68px;height:80px;object-fit:cover;border:1px solid #475569;border-radius:4px;}' +
  '.title{text-align:center;padding:0 8px;}.title h1{margin:0;font-size:14px;color:#0f172a;}.title h2{margin:2px 0 0;font-size:10.5px;font-weight:bold;color:#1e3a8a;}' +
  'table.kv{width:100%;border-collapse:collapse;margin-bottom:6px;}table.kv td{border:1px solid #cbd5e1;padding:3px 5px;vertical-align:top;}' +
  'table.kv td.lbl{width:19%;font-weight:bold;background:#f8fafc;color:#1e293b;}table.kv td.val{width:31%;color:#0f172a;}' +
  '.sec{background:#e2e8f0;font-weight:bold;padding:3px 6px;margin:7px 0 4px;border:1px solid #94a3b8;text-align:center;font-size:10.5px;}' +
  'table.grid{width:100%;border-collapse:collapse;margin-bottom:6px;font-size:9.5px;}table.grid th,table.grid td{border:1px solid #64748b;padding:2.5px 4px;text-align:left;}table.grid th{background:#f1f5f9;}' +
  '.ft{margin-top:8px;border-top:1px solid #94a3b8;padding-top:4px;font-size:8.5px;color:#475569;display:flex;justify-content:space-between;}';

function generateMemberProfilePdf(token, targetBpInput) {
  const s = requireSession_(token);
  const bp = normalizeBp_(targetBpInput || s.bp);
  const members = sheetToObjectsCached_(SHEETS.MEMBERS);
  let m = members.find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  if (!m) {
    m = sheetToObjectsCached_(SHEETS.RETIRED).find(function (x) { return normalizeBp_(x.BP_Number) === bp; });
  }
  if (!m) return { success: false, message: 'সদস্য পাওয়া যায়নি।' };

  const postings = sheetToObjectsCached_(SHEETS.POSTING_HISTORY);
  const html = '<!doctype html><html lang="bn"><head><meta charset="utf-8">' + PDF_FONT_LINK_ + '<style>' + PDF_COMMON_CSS_ + '</style></head><body>' +
    buildMemberPimsSectionHtml_(m, s, postings) + '</body></html>';

  const blob = Utilities.newBlob(html, 'text/html', bp + '.html').getAs('application/pdf');
  blob.setName('Police_PIMS_' + bp + '.pdf');
  logActivity_(s.bp, s.role, 'PDF_PROFILE_EXPORT', bp, 'PIMS প্রোফাইল PDF ডাউনলোড');
  return {
    success: true,
    fileName: 'Police_PIMS_' + bp + '.pdf',
    base64: Utilities.base64Encode(blob.getBytes())
  };
}

/**
 * মার্ক করা একাধিক সদস্যের সার্ভার PDF ডাউনলোড (PIMS বিবরণী বা তালিকা সারণি)
 */
function generateBulkMembersPdf(token, bpList, mode) {
  const s = requireSession_(token);
  const cleanBps = Array.isArray(bpList)
    ? bpList.map(function (b) { return normalizeBp_(b); }).filter(Boolean)
    : [];
  if (!cleanBps.length) {
    return { success: false, message: 'PDF ডাউনলোডের জন্য কমপক্ষে একজন সদস্যের নামের পাশে মার্ক করুন।' };
  }

  const membersMap = {};
  sheetToObjectsCached_(SHEETS.MEMBERS).forEach(function (m) {
    membersMap[normalizeBp_(m.BP_Number)] = m;
  });
  sheetToObjectsCached_(SHEETS.RETIRED).forEach(function (m) {
    const k = normalizeBp_(m.BP_Number);
    if (!membersMap[k]) membersMap[k] = m;
  });

  const selected = [];
  cleanBps.forEach(function (bp) {
    if (membersMap[bp]) selected.push(membersMap[bp]);
  });
  if (!selected.length) {
    return { success: false, message: 'নির্বাচিত সদস্যদের তথ্য ডাটাবেজে পাওয়া যায়নি।' };
  }

  const pdfMode = mode === 'roster' ? 'roster' : 'pims';
  if (pdfMode === 'pims' && selected.length > 25) {
    return { success: false, message: 'একবারে সর্বোচ্চ ২৫ জনের পূর্ণাঙ্গ PIMS PDF ডাউনলোড করা যাবে। বেশি সংখ্যক সদস্যের জন্য "তালিকা সার্ভার PDF" ব্যবহার করুন।' };
  }

  const esc = function (t) {
    return String(t == null || t === '' ? '-' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  let html = '';
  let fileName = '';
  if (pdfMode === 'roster') {
    const trs = selected.map(function (m, idx) {
      const v = sanitizeMemberForViewer_(m, s);
      const permTxt = [v.Perm_Union, v.Perm_Thana || DEFAULT_THANA, v.Perm_District || DEFAULT_DISTRICT].filter(Boolean).join(', ');
      return '<tr>' +
        '<td>' + toBanglaNumber_(idx + 1) + '</td>' +
        '<td><b>' + esc(v.BP_Number) + '</b></td>' +
        '<td>' + esc(v.Brush_No) + '</td>' +
        '<td>' + esc(v.Name_BN) + '</td>' +
        '<td>' + esc(v.Rank) + '</td>' +
        '<td>' + esc([v.Unit, v.Main_Unit].filter(Boolean).join(' / ')) + '</td>' +
        '<td>' + esc(v.Mobile) + '</td>' +
        '<td>' + esc(v.Blood_Group) + '</td>' +
        '<td>' + esc(permTxt) + '</td>' +
        '</tr>';
    }).join('');
    html = '<!doctype html><html lang="bn"><head><meta charset="utf-8">' + PDF_FONT_LINK_ + '<style>' + PDF_COMMON_CSS_ + '</style></head><body>' +
      '<table class="hdr"><tr>' +
      '<td style="width:62px;text-align:left;"><img class="logo" src="' + BRAND_LOGO_DATA_URL + '"/></td>' +
      '<td class="title"><h1>' + esc(APP_TITLE) + '</h1><h2>নির্বাচিত পুলিশ সদস্য তালিকা (মোট: ' + toBanglaNumber_(selected.length) + ' জন)</h2></td>' +
      '<td style="width:62px;"></td>' +
      '</tr></table>' +
      '<table class="grid"><thead><tr><th>ক্রমিক</th><th>বিপি নং</th><th>ব্রাশ</th><th>নাম</th><th>পদবী</th><th>কর্মস্থল</th><th>মোবাইল</th><th>রক্ত</th><th>স্থায়ী ঠিকানা</th></tr></thead><tbody>' + trs + '</tbody></table>' +
      '<div class="ft"><span>' + esc(APP_TITLE) + '</span><span>প্রিন্ট তারিখ: ' + esc(nowIso_()) + '</span></div>' +
      '</body></html>';
    fileName = 'DUPMP_Roster_Server_' + selected.length + '_Members.pdf';
  } else {
    const postings = sheetToObjectsCached_(SHEETS.POSTING_HISTORY);
    const pages = selected.map(function (m) {
      return buildMemberPimsSectionHtml_(m, s, postings);
    }).join('');
    html = '<!doctype html><html lang="bn"><head><meta charset="utf-8">' + PDF_FONT_LINK_ + '<style>' + PDF_COMMON_CSS_ + '</style></head><body>' + pages + '</body></html>';
    fileName = selected.length === 1
      ? 'Police_PIMS_' + normalizeBp_(selected[0].BP_Number) + '.pdf'
      : 'DUPMP_PIMS_Server_' + selected.length + '_Members.pdf';
  }

  const blob = Utilities.newBlob(html, 'text/html', 'bulk.html').getAs('application/pdf');
  blob.setName(fileName);
  logActivity_(s.bp, s.role, 'BULK_SERVER_PDF_EXPORT', '', pdfMode + ' PDF (' + selected.length + ' জন)');
  return {
    success: true,
    fileName: fileName,
    count: selected.length,
    base64: Utilities.base64Encode(blob.getBytes())
  };
}
`;

export const GS_BACKEND_FILES: GasFileEntry[] = [
  {
    filename: 'Code.gs',
    gasType: 'Script',
    summary: 'মূল কনফিগারেশন, দুমকির ৫টি ইউনিয়ন তালিকা, ১০-ডিজিট বিপি ভ্যালিডেশন, এবং আল্ট্রা-ফাস্ট বুটস্ট্র্যাপ ক্যাশ।',
    content: CODE_GS
  },
  {
    filename: 'auth_security.gs',
    gasType: 'Script',
    summary: '১০-ডিজিট বিপি নম্বর দিয়ে নিরাপদ লগইন, নিবন্ধন ও রোল-ভিত্তিক প্রবেশাধিকার।',
    content: AUTH_SECURITY_GS
  },
  {
    filename: 'member_service.gs',
    gasType: 'Script',
    summary: 'সদস্য ডিরেক্টরি, স্থায়ী ঠিকানার ইউনিয়নভিত্তিক পরিসংখ্যান ও PIMS বিবরণী।',
    content: MEMBER_SERVICE_GS
  },
  {
    filename: 'approval_service.gs',
    gasType: 'Script',
    summary: 'সদস্য সংযোজন, অনুমোদন, একক getApprovalsBundle কল ও ১০-ডিজিট বিপি যাচাই।',
    content: APPROVAL_SERVICE_GS
  },
  {
    filename: 'unit_address_service.gs',
    gasType: 'Script',
    summary: 'ক্যাশড ইউনিট ও ঠিকানা মাস্টার এবং স্থায়ী ইউনিয়নের ৫টি তালিকা।',
    content: UNIT_ADDRESS_SERVICE_GS
  },
  {
    filename: 'media_service.gs',
    gasType: 'Script',
    summary: 'গুগল ড্রাইভ ছবি ক্যাশিং ও সুপার এডমিন মিডিয়া ব্যবস্থাপনা।',
    content: MEDIA_SERVICE_GS
  },
  {
    filename: 'reports_export.gs',
    gasType: 'Script',
    summary: 'স্থায়ী ইউনিয়নভিত্তিক রিপোর্ট, Excel/CSV এক্সপোর্ট ও PIMS A4 PDF জেনারেটর।',
    content: REPORTS_EXPORT_GS
  },
  {
    filename: 'community_service.gs',
    gasType: 'Script',
    summary: 'ক্যাশড নিউজ টিকার, জন্মদিন, বার্তা কেন্দ্র ও পোল সার্ভিস।',
    content: COMMUNITY_SERVICE_GS
  },
  {
    filename: 'audit_service.gs',
    gasType: 'Script',
    summary: 'দ্রুত ক্যাশড অ্যাক্টিভিটি লগ ও এডিট হিস্ট্রি।',
    content: AUDIT_SERVICE_GS
  }
];
