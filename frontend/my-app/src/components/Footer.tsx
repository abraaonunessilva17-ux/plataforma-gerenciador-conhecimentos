import Image from "next/image"; //Importaremos uma imagem para o logo do menu. 
import {
  FaFacebook,
  FaWhatsapp,
  FaEnvelope
} from "react-icons/fa6";

export default function Footer() {
    return(
        <footer className="flex shadow-[0_-5px_10px_rgba(0,0,0,0.35)] border-t-6 border-t-white">
          <div className="w-full bg-[#2F4DF7] min-h-40 py-8">
            <div className="w-full md:max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-0 px-10 py-6 md:h-full">
                <div className="flex-1 text-white">
                   <p>Todos os direitos reservados!</p>
                </div>
                <div className="flex-1 flex flex-col gap-2 items-center">

                  <p className="text-white text-xl font-bold">Entre em contato.</p>

                   <div className="flex justify-baseline items-center gap-1 text-white">
                    <FaWhatsapp className="text-2xl" />
                      <p className="text-white">(98) 9 8154-2065</p>
                   </div>

                   <div className="flex justify-baseline items-center gap-1 text-white">
                      <FaEnvelope className="text-2xl" />
                       <p className="text-white">contato@abnistes.com</p>
                   </div>
      
                </div>
                <div className="flex-1 flex justify-end">
                   <Image
                   src={"/logo2.webp"}
                   alt={"Logo do site"}
                   width={100}
                   height={0}
                   />
                </div>
            </div>
          </div>
        </footer>
    )
}