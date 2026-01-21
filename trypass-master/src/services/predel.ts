import DB from '@database/connect'
import { DBResponse } from '@interfaces/db'
import { UsersInstance } from '@interfaces/models/users.interface'
import Formatter from '@helpers/formatter'

class Predel {
    private models = DB.models
    private format = new Formatter()
    public async plusTon(wallet: string, ton: number): DBResponse<UsersInstance | void> {
        try {
            const user = await this.models.Users.findOne({
                where: {
                    ton_wallet_address_hex: wallet,
                },
            });
            if (!user) return;
            
            const tonCome = Math.round(this.format.formatFromNano(ton)); // Округляем до целого
            const tonToWord = this.format.tryPayed(tonCome);
            
            const predelPlus = {
                predel: user.predel + tonToWord,
            };
            
            if (!Number.isInteger(predelPlus.predel)) {
                throw new Error("Predel value must be an integer");
            }
            
            await user.update(predelPlus);
            return user;
        } catch (error: any) {
            //eslint-disable-next-line no-console
            console.error("Error in plusTon:", error.message);
            throw error;
        }
    }
    
    public async minusOne(wallet: string): DBResponse<UsersInstance | void> {
        try {
            const user = await this.models.Users.findOne({
                where: {
                    ton_wallet_address_hex: wallet,
                },
            });
            if (!user || user.predel === 0) return;
            
            const predelMinus = {
                predel: user.predel - 1,
            };
            
            if (!Number.isInteger(predelMinus.predel)) {
                throw new Error("Predel value must be an integer");
            }
            
            await user.update(predelMinus);
            return user;
        } catch (error: any) {
            //eslint-disable-next-line no-console
            console.error("Error in minusOne:", error.message);
            throw error;
        }
    }
    
    public async minusMore(
        wallet: string,
        dlina: number
    ): DBResponse<UsersInstance | { message: string }> {
        try {
            const user = await this.models.Users.findOne({ where: { ton_wallet_address_hex: wallet } });
            if (!user || user.predel < dlina || user.predel === 0) {
                return {
                    message: `Необходимо пополнить на ${dlina - (user?.predel || 0)} слов`,
                };
            }
            
            const predelMinus = {
                predel: user.predel - dlina,
            };
            
            if (!Number.isInteger(predelMinus.predel)) {
                throw new Error("Predel value must be an integer");
            }
            
            await user.update(predelMinus);
            return user;
        } catch (error: any) {
            //eslint-disable-next-line no-console
            console.error("Error in minusMore:", error.message);
            throw error;
        }
    }
}

export default Predel
