import { useState } from "react";
import apiClient from "@/core/api/apiClient";
import { Modal, Button, Input, Spinner } from "@/shared/components/ui";

export default function MessageModal({ isOpen, onClose, context, contextId, eventData, onSuccess }) {
     const [recipientType, setRecipientType] = useState("manual");
     const [recipientValue, setRecipientValue] = useState("");
     const [message, setMessage] = useState("");
     const [channels, setChannels] = useState(["WHATSAPP"]);
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState("");
     const [success, setSuccess] = useState("");

     const groups = ["PADRES", "DOCENTES", "AUXILIARES", "DIRECTOR", "SECRETARIA"];

     const handleChannelToggle = (channel) => {
          if (channels.includes(channel)) {
               setChannels(channels.filter((c) => c !== channel));
          } else {
               setChannels([...channels, channel]);
          }
     };

     const handleSend = async () => {
          try {
               setLoading(true);
               setError("");
               setSuccess("");

               if (!recipientValue.trim()) {
                    setError("Por favor completa el campo de destinatario");
                    return;
               }

               if (!message.trim()) {
                    setError("Por favor escribe un mensaje");
                    return;
               }

               if (channels.length === 0) {
                    setError("Por favor selecciona al menos un canal");
                    return;
               }

               const payload = {
                    context: context || "event",
                    contextId: contextId,
                    recipients: {
                         type: recipientType,
                         value: recipientValue,
                    },
                    channels: channels,
                    message: message,
                    metadata: {
                         timestamp: new Date().toISOString(),
                         // Pass event data so the backend can format professional templates
                         ...(eventData && {
                              title: eventData.title || "",
                              eventType: eventData.eventType || "",
                              description: eventData.description || "",
                              startDate: eventData.startDate || "",
                              imageUrl: eventData.imageUrl || "",
                         }),
                    },
               };

               const response = await apiClient.post("/api/v1/messaging/send", payload);

               if (response.data && response.data.status === "SENT") {
                    setSuccess(`✅ Mensaje enviado exitosamente a ${response.data.recipientCount} destinatario(s)`);
                    setTimeout(() => {
                         onClose();
                         if (onSuccess) onSuccess(response.data);
                    }, 2000);
               } else if (response.data && response.data.status === "DELIVERED") {
                    setSuccess(`✅ Mensaje entregado a ${response.data.recipientCount} destinatario(s)`);
                    setTimeout(() => {
                         onClose();
                         if (onSuccess) onSuccess(response.data);
                    }, 2000);
               } else {
                    setError(response.data?.error || "Error al enviar el mensaje");
               }
          } catch (err) {
               setError(err.response?.data?.error || "Error de conexión al enviar el mensaje");
          } finally {
               setLoading(false);
          }
     };

     const handleClose = () => {
          // Reset form
          setRecipientType("manual");
          setRecipientValue("");
          setMessage("");
          setChannels(["WHATSAPP"]);
          setError("");
          setSuccess("");
          onClose();
     };

     return (
          <Modal isOpen={isOpen} onClose={handleClose} title="Enviar Mensaje" size="md">
               <div className="flex flex-col gap-6 p-6">
                    {/* Tipo de Destinatario */}
                    <div className="space-y-3">
                         <label className="block text-sm font-semibold text-gray-700">Tipo de Destinatario</label>
                         <div className="grid grid-cols-3 gap-2">
                              {["manual", "group", "specific"].map((type) => (
                                   <button
                                        key={type}
                                        onClick={() => {
                                             setRecipientType(type);
                                             setRecipientValue("");
                                        }}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                             recipientType === type
                                                  ? "bg-primary-600 text-white"
                                                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                        }`}
                                   >
                                        {type === "manual"
                                             ? "Número Manual"
                                             : type === "group"
                                                  ? "Grupo"
                                                  : "Contacto Específico"}
                                   </button>
                              ))}
                         </div>
                    </div>

                    {/* Destinatario Input */}
                    <div className="space-y-2">
                         <label className="block text-sm font-semibold text-gray-700">
                              {recipientType === "manual"
                                   ? "Número de Teléfono"
                                   : recipientType === "group"
                                        ? "Selecciona un Grupo"
                                        : "ID del Contacto"}
                         </label>

                         {recipientType === "manual" && (
                              <Input
                                   type="tel"
                                   value={recipientValue}
                                   onChange={(e) => setRecipientValue(e.target.value)}
                                   placeholder="Ej: +51 999 999 999 o 999999999"
                                   className="w-full"
                              />
                         )}

                         {recipientType === "group" && (
                              <select
                                   value={recipientValue}
                                   onChange={(e) => setRecipientValue(e.target.value)}
                                   className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                              >
                                   <option value="">-- Selecciona un grupo --</option>
                                   {groups.map((group) => (
                                        <option key={group} value={group}>
                                             {group}
                                        </option>
                                   ))}
                              </select>
                         )}

                         {recipientType === "specific" && (
                              <Input
                                   type="text"
                                   value={recipientValue}
                                   onChange={(e) => setRecipientValue(e.target.value)}
                                   placeholder="Ej: guardian-123 o teacher-456"
                                   className="w-full"
                              />
                         )}
                    </div>

                    {/* Canales de Comunicación */}
                    <div className="space-y-3">
                         <label className="block text-sm font-semibold text-gray-700">Canales</label>
                         <div className="flex gap-4">
                              {["WHATSAPP", "EMAIL"].map((channel) => (
                                   <label key={channel} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                             type="checkbox"
                                             checked={channels.includes(channel)}
                                             onChange={() => handleChannelToggle(channel)}
                                             className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                        />
                                        <span className="text-sm text-gray-700">{channel}</span>
                                   </label>
                              ))}
                         </div>
                    </div>

                    {/* Mensaje */}
                    <div className="space-y-2">
                         <label className="block text-sm font-semibold text-gray-700">Mensaje</label>
                         <textarea
                              value={message}
                              onChange={(e) => setMessage(e.target.value)}
                              placeholder="Escribe tu mensaje aquí..."
                              rows={5}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                         />
                         <div className="text-xs text-gray-500">{message.length} caracteres</div>
                    </div>

                    {/* Error Message */}
                    {error && (
                         <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                              {error}
                         </div>
                    )}

                    {/* Success Message */}
                    {success && (
                         <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                              {success}
                         </div>
                    )}

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                         <Button
                              variant="outline"
                              className="flex-1"
                              onClick={handleClose}
                              disabled={loading}
                         >
                              Cancelar
                         </Button>
                         <Button
                              variant="primary"
                              className="flex-1"
                              onClick={handleSend}
                              disabled={loading}
                         >
                              {loading ? (
                                   <div className="flex items-center gap-2">
                                        <Spinner size="sm" /> Enviando...
                                   </div>
                              ) : (
                                   "Enviar Mensaje"
                              )}
                         </Button>
                    </div>
               </div>
          </Modal>
     );
}
