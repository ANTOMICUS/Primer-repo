import { useEffect, useState } from 'react';

export function useNotificaciones() {
  const [permiso, setPermiso] = useState<NotificationPermission>('default');
  const [notificacionesActivas, setNotificacionesActivas] = useState<Notification[]>([]);

  useEffect(() => {
    if ('Notification' in window) {
      setPermiso(Notification.permission);
    }
  }, []);

  const solicitarPermiso = async () => {
    if (!('Notification' in window)) {
      alert('Tu navegador no soporta notificaciones');
      return false;
    }

    if (Notification.permission === 'granted') {
      setPermiso('granted');
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permiso = await Notification.requestPermission();
      setPermiso(permiso);
      return permiso === 'granted';
    }

    return false;
  };

  const mostrarNotificacion = (titulo: string, opciones?: NotificationOptions) => {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return null;
    }

    const notificacion = new Notification(titulo, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      requireInteraction: false,
      ...opciones,
    });

    setNotificacionesActivas(prev => [...prev, notificacion]);

    notificacion.onclose = () => {
      setNotificacionesActivas(prev => prev.filter(n => n !== notificacion));
    };

    return notificacion;
  };

  return {
    permiso,
    solicitarPermiso,
    mostrarNotificacion,
    notificacionesActivas,
  };
}


